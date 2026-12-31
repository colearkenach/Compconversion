<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { SKILL_CATEGORIES, SKILLS, FIGHTING_STYLES, SKILL_RANK_RULES } from '@/data'
  import type { Skill, SkillId } from '@/data/types'
  import { uid, type Character, type PerformSkill } from '@/rules/character'
  import { nextRankCost, rankCost, skillBonus, performBonus } from '@/rules/skills'
  import { randomSkills, type RandomSkillStep } from '@/rules/random'
  import { useRoller } from '@/composables/roller'
  import AbilityButton from '@/components/AbilityButton.vue'
  import InfoTip from '@/components/InfoTip.vue'

  // `building`: inside the character builder (no dice buttons, shows quick start and random).
  const props = defineProps<{ character: Character; building?: boolean }>()
  const roller = useRoller()
  const c = computed(() => props.character)
  const styleId = ref<string | null>(null)
  const lastRandom = ref<RandomSkillStep[] | null>(null)

  const byCategory = computed(() =>
    SKILL_CATEGORIES.map(cat => ({ ...cat, skills: SKILLS.filter(s => s.category === cat.id) }))
  )

  const fmt = (n: number) => (n >= 0 ? `+${n}` : `${n}`)

  function setRank(id: SkillId, rank: number) {
    c.value.skills[id] = Math.max(0, Math.min(5, rank))
  }

  function bonusText(id: SkillId) {
    const b = skillBonus(c.value, id)
    return `${fmt(b.bonus)}${b.dice > 1 ? ' · roll 2D12' : ''}`
  }

  function rankRows(s: Skill) {
    return s.ranks.map((text, i) => {
      const generic = SKILL_RANK_RULES[i]?.bonus ?? ''
      const label = s.id === 'guns' ? (['P', 'R', 'S', '5'][i] ?? `${i + 1}`) : `${i + 1}`
      return { label, generic: s.id === 'guns' ? '' : generic, text }
    })
  }

  function roll(id: SkillId) {
    const b = skillBonus(c.value, id)
    roller.check(`${c.value.name}: ${SKILLS.find(s => s.id === id)?.name}`, {
      bonus: b.bonus,
      dice: b.dice,
      fatigue: c.value.current.statuses.Fatigue ?? 0,
    })
  }

  function rollPerform(p: PerformSkill) {
    const b = performBonus(c.value, p)
    roller.check(`${c.value.name}: Perform (${p.name || '?'})`, {
      bonus: b.bonus,
      dice: b.dice,
      fatigue: c.value.current.statuses.Fatigue ?? 0,
    })
  }

  function addPerform() {
    c.value.performs.push({ id: uid(), name: '', rank: 1 })
  }

  function removePerform(id: string) {
    c.value.performs = c.value.performs.filter(p => p.id !== id)
  }

  const gunRanks = [
    { key: 'pistol', label: 'P', title: 'Pistol (+1 to hit)' },
    { key: 'rifle', label: 'R', title: 'Rifle (+1 to hit)' },
    { key: 'shotgun', label: 'S', title: 'Shotgun (+1 to hit)' },
    { key: 'mastery', label: '5', title: 'Rank 5 (after P, R and S): roll 2 dice, gun bonuses' },
  ] as const

  function gunsStep(delta: number) {
    const order = ['pistol', 'rifle', 'shotgun', 'mastery'] as const
    if (delta > 0) {
      const next = order.find(k => !c.value.guns[k])
      if (next) c.value.guns[next] = true
    } else {
      const last = [...order].reverse().find(k => c.value.guns[k])
      if (last) c.value.guns[last] = false
    }
  }
  const gunsCount = computed(() => Object.values(c.value.guns).filter(Boolean).length)

  /** Raise skills to a fighting style's requirements (first option of each). */
  function applyStyle() {
    const style = FIGHTING_STYLES.find(s => s.id === styleId.value)
    if (!style) return
    for (const r of style.requirements) {
      const o = r.anyOf[0]
      if (o.skill === 'perform') {
        const name = o.perform?.[0] ?? 'Sing'
        const existing = c.value.performs.find(p => p.name.toLowerCase() === name.toLowerCase())
        if (existing) existing.rank = Math.max(existing.rank, o.rank)
        else c.value.performs.push({ id: uid(), name, rank: o.rank })
      } else if (o.skill.startsWith('guns_')) {
        c.value.guns[o.skill.slice(5) as 'pistol'] = true
      } else {
        c.value.skills[o.skill as SkillId] = Math.max(c.value.skills[o.skill as SkillId], o.rank)
      }
    }
  }

  function spendRandomly() {
    lastRandom.value = randomSkills(c.value)
  }
</script>

<template>
  <div>
    <div class="d-flex flex-wrap align-center gap-2 mb-3">
      <h2 class="text-h6">Skills</h2>
      <InfoTip
        :text="[
          'Roll 1D12 + your bonus. Ranks 1-3 add +1 each; rank 4 rolls 2D12 and keeps one; rank 5 grants an ability.',
          'Ranks cost 1, 2, 3, 3, 3 Skill Points. Guns ranks cost 3 each and can be bought in any order.',
        ]"
      />
      <v-spacer />
      <template v-if="building">
        <v-select
          v-model="styleId"
          :items="FIGHTING_STYLES"
          item-title="name"
          item-value="id"
          label="Meet a fighting style's requirements"
          density="compact"
          style="flex: 1 1 240px; max-width: 320px"
        />
        <v-btn
          :disabled="!styleId"
          variant="tonal"
          @click="applyStyle"
        >
          Apply
        </v-btn>
        <v-tooltip
          text="Quick start 7: roll a category and a skill, take its next rank, and repeat until you run out of Skill Points."
        >
          <template #activator="{ props: p }">
            <v-btn
              v-bind="p"
              variant="tonal"
              prepend-icon="mdi-dice-d12-outline"
              @click="spendRandomly"
            >
              Random
            </v-btn>
          </template>
        </v-tooltip>
      </template>
    </div>
    <v-alert
      v-if="lastRandom"
      type="info"
      variant="tonal"
      density="compact"
      closable
      class="mb-3"
      @click:close="lastRandom = null"
    >
      Random ranks:
      {{
        lastRandom.length
          ? lastRandom.map(s => `${s.skill} ${s.rank}`).join(', ')
          : 'none (no Skill Points left)'
      }}
    </v-alert>

    <template
      v-for="cat in byCategory"
      :key="cat.id"
    >
      <div class="d-flex align-center mt-4 mb-2">
        <h3 class="text-h6">{{ cat.name }}</h3>
        <InfoTip :text="cat.description" />
      </div>
      <template
        v-for="s in cat.skills"
        :key="s.id"
      >
        <div class="item-row mb-2">
          <div class="item-controls">
            <template v-if="s.id === 'perform'">
              <v-btn
                icon="mdi-plus"
                size="x-small"
                color="primary"
                variant="flat"
                aria-label="Add a Perform skill"
                @click="addPerform"
              />
            </template>
            <template v-else-if="s.id === 'guns'">
              <v-btn
                icon="mdi-plus"
                size="x-small"
                variant="tonal"
                :disabled="gunsCount >= 4"
                aria-label="Add a Guns rank"
                @click="gunsStep(1)"
              />
              <v-btn
                icon="mdi-minus"
                size="x-small"
                variant="tonal"
                :disabled="!gunsCount"
                aria-label="Remove a Guns rank"
                @click="gunsStep(-1)"
              />
            </template>
            <template v-else>
              <v-btn
                icon="mdi-plus"
                size="x-small"
                variant="tonal"
                :disabled="c.skills[s.id] >= 5"
                :aria-label="`Raise ${s.name}`"
                @click="setRank(s.id, c.skills[s.id] + 1)"
              />
              <v-btn
                icon="mdi-minus"
                size="x-small"
                variant="tonal"
                :disabled="!c.skills[s.id]"
                :aria-label="`Lower ${s.name}`"
                @click="setRank(s.id, c.skills[s.id] - 1)"
              />
            </template>
          </div>
          <v-expansion-panels class="item-body">
            <v-expansion-panel>
              <v-expansion-panel-title>
                <div class="d-flex flex-wrap align-center gap-2 w-100">
                  <div style="min-width: 140px">
                    <div class="font-weight-bold">{{ s.name }}</div>
                    <div class="text-caption text-medium-emphasis">
                      <template v-if="s.id === 'perform'">
                        {{ c.performs.length }} performance{{ c.performs.length === 1 ? '' : 's' }}
                      </template>
                      <template v-else-if="s.id === 'guns'">
                        {{ gunsCount }}/4 ranks · {{ gunsCount * 3 }} SP · rolls at +0
                      </template>
                      <template v-else>
                        {{ bonusText(s.id) }} · {{ rankCost(c.skills[s.id]) }} SP
                        <span v-if="nextRankCost(c.skills[s.id]) != null">
                          · next {{ nextRankCost(c.skills[s.id]) }}
                        </span>
                      </template>
                    </div>
                  </div>
                  <v-spacer />
                  <div
                    v-if="s.id === 'guns'"
                    class="d-flex gap-1"
                    @click.stop
                  >
                    <v-btn
                      v-for="g in gunRanks"
                      :key="g.key"
                      :title="g.title"
                      :color="c.guns[g.key] ? 'primary' : undefined"
                      :variant="c.guns[g.key] ? 'flat' : 'outlined'"
                      size="small"
                      min-width="36"
                      :disabled="
                        g.key === 'mastery' &&
                        !c.guns.mastery &&
                        !(c.guns.pistol && c.guns.rifle && c.guns.shotgun)
                      "
                      @click="c.guns[g.key] = !c.guns[g.key]"
                    >
                      {{ g.label }}
                    </v-btn>
                  </div>
                  <div
                    v-else-if="s.id !== 'perform'"
                    @click.stop
                  >
                    <v-rating
                      :model-value="c.skills[s.id]"
                      length="5"
                      density="compact"
                      size="small"
                      color="primary"
                      active-color="primary"
                      empty-icon="mdi-circle-outline"
                      full-icon="mdi-circle"
                      clearable
                      :aria-label="`${s.name} rank`"
                      @update:model-value="setRank(s.id, Number($event))"
                    />
                  </div>
                  <v-btn
                    v-if="!building && s.id !== 'perform'"
                    icon="mdi-dice-d12-outline"
                    size="small"
                    variant="text"
                    color="primary"
                    :aria-label="`Roll ${s.name}`"
                    @click.stop="roll(s.id)"
                  />
                </div>
              </v-expansion-panel-title>
              <v-expansion-panel-text>
                <p class="mb-2">{{ s.summary }}</p>
                <ul class="pl-4 mb-3 text-body-2">
                  <li
                    v-for="n in s.notes"
                    :key="n"
                  >
                    {{ n }}
                  </li>
                </ul>
                <v-table density="compact">
                  <thead>
                    <tr>
                      <th style="width: 70px">Rank</th>
                      <th>Benefit</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="(row, i) in rankRows(s)"
                      :key="i"
                      :class="{
                        'font-weight-bold':
                          s.id !== 'guns' && s.id !== 'perform' && c.skills[s.id] === i + 1,
                      }"
                    >
                      <td>{{ row.label }}</td>
                      <td>
                        {{ row.generic }}
                        <span v-if="row.generic && row.text">·</span>
                        {{ row.text }}
                      </td>
                    </tr>
                  </tbody>
                </v-table>
                <div
                  v-if="s.abilities?.length"
                  class="d-flex flex-wrap gap-2 mt-3"
                >
                  <AbilityButton
                    v-for="a in s.abilities"
                    :key="a.name"
                    :name="a.name"
                    :usage="a.usage"
                    :range="a.range"
                    :effect="a.effect"
                    :source="`${s.name} skill ability`"
                  />
                </div>
              </v-expansion-panel-text>
            </v-expansion-panel>
          </v-expansion-panels>
        </div>

        <!-- Perform instances, each its own row -->
        <template v-if="s.id === 'perform'">
          <div
            v-for="p in c.performs"
            :key="p.id"
            class="item-row mb-2 ml-8"
          >
            <div class="item-controls">
              <v-btn
                icon="mdi-plus"
                size="x-small"
                variant="tonal"
                :disabled="p.rank >= 5"
                aria-label="Raise this Perform"
                @click="p.rank = Math.min(5, p.rank + 1)"
              />
              <v-btn
                icon="mdi-minus"
                size="x-small"
                variant="tonal"
                :aria-label="p.rank > 1 ? 'Lower this Perform' : 'Remove this Perform'"
                @click="p.rank > 1 ? p.rank-- : removePerform(p.id)"
              />
            </div>
            <v-card class="item-body">
              <v-card-text class="d-flex flex-wrap align-center gap-2 py-2">
                <v-text-field
                  v-model="p.name"
                  density="compact"
                  placeholder="Sing, Cook, Religion…"
                  label="Perform"
                  style="max-width: 240px"
                />
                <v-rating
                  v-model="p.rank"
                  length="5"
                  density="compact"
                  size="small"
                  color="primary"
                  active-color="primary"
                  empty-icon="mdi-circle-outline"
                  full-icon="mdi-circle"
                  aria-label="Perform rank"
                />
                <span class="text-caption">
                  {{ fmt(performBonus(c, p).bonus) }} · {{ rankCost(p.rank) }} SP
                </span>
                <v-spacer />
                <v-btn
                  v-if="!building"
                  icon="mdi-dice-d12-outline"
                  size="small"
                  variant="text"
                  color="primary"
                  aria-label="Roll this Perform"
                  @click="rollPerform(p)"
                />
              </v-card-text>
            </v-card>
          </div>
        </template>
      </template>
    </template>
  </div>
</template>
