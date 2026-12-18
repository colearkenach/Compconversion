<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { SKILL_CATEGORIES, SKILLS, FIGHTING_STYLES } from '@/data'
  import type { Skill, SkillId } from '@/data/types'
  import { uid, type Character } from '@/rules/character'
  import { nextRankCost, rankCost, skillBonus, performBonus } from '@/rules/skills'
  import { useRoller } from '@/composables/roller'
  import RichText from '@/components/RichText.vue'

  const props = defineProps<{ character: Character; showQuickStart?: boolean }>()
  const roller = useRoller()
  const c = computed(() => props.character)
  const detail = ref<Skill | null>(null)
  const styleId = ref<string | null>(null)

  const byCategory = computed(() =>
    SKILL_CATEGORIES.map(cat => ({ ...cat, skills: SKILLS.filter(s => s.category === cat.id) }))
  )

  function setRank(id: SkillId, rank: number) {
    c.value.skills[id] = Math.max(0, Math.min(5, rank))
  }

  const fmt = (n: number) => (n >= 0 ? `+${n}` : `${n}`)
  const bonusText = (id: SkillId) => {
    const b = skillBonus(c.value, id)
    return `${fmt(b.bonus)}${b.dice > 1 ? ' · 2D12' : ''}`
  }

  function roll(id: SkillId) {
    const b = skillBonus(c.value, id)
    roller.check(`${c.value.name}: ${SKILLS.find(s => s.id === id)?.name}`, {
      bonus: b.bonus,
      dice: b.dice,
      fatigue: c.value.current.statuses.Fatigue ?? 0,
    })
  }

  function rollPerform(i: number) {
    const p = c.value.performs[i]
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

  const gunRanks = [
    { key: 'pistol', label: 'P', title: 'Pistol' },
    { key: 'rifle', label: 'R', title: 'Rifle' },
    { key: 'shotgun', label: 'S', title: 'Shotgun' },
    { key: 'mastery', label: '5', title: 'Mastery (all four: roll 2 dice)' },
  ] as const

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
</script>

<template>
  <div>
    <v-card
      v-if="showQuickStart"
      variant="tonal"
      class="mb-4"
    >
      <v-card-text class="d-flex flex-wrap align-center gap-2">
        <div class="mr-2">
          <div class="text-subtitle-2">Quick start</div>
          <div class="text-caption text-medium-emphasis">
            Raise your skills to meet a fighting style’s requirements.
          </div>
        </div>
        <v-select
          v-model="styleId"
          :items="FIGHTING_STYLES"
          item-title="name"
          item-value="id"
          label="Fighting style"
          style="max-width: 260px"
        />
        <v-btn
          :disabled="!styleId"
          color="primary"
          variant="flat"
          @click="applyStyle"
        >
          Apply
        </v-btn>
      </v-card-text>
    </v-card>

    <v-row>
      <v-col
        v-for="cat in byCategory"
        :key="cat.id"
        cols="12"
        lg="6"
      >
        <v-card>
          <v-card-item
            :title="cat.name"
            :subtitle="cat.description"
          />
          <v-list density="compact">
            <template
              v-for="s in cat.skills"
              :key="s.id"
            >
              <!-- Guns: four separately bought ranks -->
              <v-list-item v-if="s.id === 'guns'">
                <template #title>
                  <span
                    class="cursor-pointer"
                    @click="detail = s"
                  >
                    {{ s.name }}
                  </span>
                </template>
                <template #subtitle>3 SP per rank · rolls at +0</template>
                <template #append>
                  <v-btn-toggle
                    multiple
                    density="compact"
                    variant="outlined"
                    divided
                    class="mr-2"
                  >
                    <v-btn
                      v-for="g in gunRanks"
                      :key="g.key"
                      :title="g.title"
                      :active="c.guns[g.key]"
                      :color="c.guns[g.key] ? 'primary' : undefined"
                      size="small"
                      @click="c.guns[g.key] = !c.guns[g.key]"
                    >
                      {{ g.label }}
                    </v-btn>
                  </v-btn-toggle>
                  <v-btn
                    icon="mdi-dice-d10-outline"
                    size="small"
                    variant="text"
                    :aria-label="`Roll ${s.name}`"
                    @click="roll('guns')"
                  />
                </template>
              </v-list-item>

              <!-- Perform: named instances -->
              <template v-else-if="s.id === 'perform'">
                <v-list-item>
                  <template #title>
                    <span
                      class="cursor-pointer"
                      @click="detail = s"
                    >
                      Perform
                    </span>
                  </template>
                  <template #subtitle>One entry per performance (Sing, Cook, Religion…)</template>
                  <template #append>
                    <v-btn
                      size="small"
                      variant="tonal"
                      prepend-icon="mdi-plus"
                      @click="addPerform"
                    >
                      Add
                    </v-btn>
                  </template>
                </v-list-item>
                <v-list-item
                  v-for="(p, i) in c.performs"
                  :key="p.id"
                  class="pl-8"
                >
                  <div class="d-flex align-center gap-2">
                    <v-text-field
                      v-model="p.name"
                      density="compact"
                      placeholder="What do you perform?"
                      label="Perform"
                      style="max-width: 220px"
                    />
                    <v-rating
                      v-model="p.rank"
                      length="5"
                      density="compact"
                      size="small"
                      color="primary"
                      empty-icon="mdi-circle-outline"
                      full-icon="mdi-circle"
                      clearable
                    />
                    <span
                      class="text-caption"
                      style="min-width: 54px"
                    >
                      {{ fmt(performBonus(c, p).bonus) }}
                    </span>
                    <v-btn
                      icon="mdi-dice-d10-outline"
                      size="small"
                      variant="text"
                      aria-label="Roll Perform"
                      @click="rollPerform(i)"
                    />
                    <v-btn
                      icon="mdi-close"
                      size="small"
                      variant="text"
                      aria-label="Remove Perform"
                      @click="c.performs.splice(i, 1)"
                    />
                  </div>
                </v-list-item>
              </template>

              <v-list-item v-else>
                <template #title>
                  <span
                    class="cursor-pointer"
                    @click="detail = s"
                  >
                    {{ s.name }}
                  </span>
                </template>
                <template #subtitle>
                  {{ bonusText(s.id) }}
                  <span
                    v-if="nextRankCost(c.skills[s.id]) != null"
                    class="ml-1"
                  >
                    · next rank {{ nextRankCost(c.skills[s.id]) }} SP
                  </span>
                  <span
                    v-else
                    class="ml-1"
                  >
                    · max
                  </span>
                </template>
                <template #append>
                  <v-rating
                    :model-value="c.skills[s.id]"
                    length="5"
                    density="compact"
                    size="small"
                    color="primary"
                    empty-icon="mdi-circle-outline"
                    full-icon="mdi-circle"
                    clearable
                    :aria-label="`${s.name} rank`"
                    @update:model-value="setRank(s.id, Number($event))"
                  />
                  <span
                    class="text-caption mx-2"
                    style="min-width: 36px"
                  >
                    {{ rankCost(c.skills[s.id]) }} SP
                  </span>
                  <v-btn
                    icon="mdi-dice-d10-outline"
                    size="small"
                    variant="text"
                    :aria-label="`Roll ${s.name}`"
                    @click="roll(s.id)"
                  />
                </template>
              </v-list-item>
            </template>
          </v-list>
        </v-card>
      </v-col>
    </v-row>

    <v-dialog
      :model-value="!!detail"
      max-width="640"
      scrollable
      @update:model-value="detail = null"
    >
      <v-card
        v-if="detail"
        :title="detail.name"
        :subtitle="detail.summary"
      >
        <v-card-text>
          <ul class="mb-3 pl-4">
            <li
              v-for="n in detail.notes"
              :key="n"
            >
              {{ n }}
            </li>
          </ul>
          <v-table density="compact">
            <tbody>
              <tr
                v-for="(r, i) in detail.ranks"
                :key="i"
              >
                <td class="text-no-wrap">
                  Rank {{ detail.id === 'guns' ? (['P', 'R', 'S', '5'][i] ?? i + 1) : i + 1 }}
                </td>
                <td>{{ r || (i < 3 ? '+1 to checks' : i === 3 ? 'Roll 2D12, keep one' : '') }}</td>
              </tr>
            </tbody>
          </v-table>
          <div
            v-for="a in detail.abilities ?? []"
            :key="a.name"
            class="mt-4"
          >
            <div class="text-subtitle-1 text-primary">{{ a.name }}</div>
            <div class="text-caption text-medium-emphasis">
              {{ [a.usage, a.range && `Range ${a.range}`].filter(Boolean).join(' · ') }}
            </div>
            <RichText :text="a.effect" />
          </div>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="detail = null">Close</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>
