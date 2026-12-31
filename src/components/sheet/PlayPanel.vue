<script setup lang="ts">
  import { computed } from 'vue'
  import {
    ANCESTRY_BY_ID,
    DEVELOPMENT_BY_ID,
    FIGHTING_STYLE_BY_ID,
    SKILLS,
    STATUS_EFFECTS,
    STACKING_STATUSES,
    MELEE_WEAPONS,
    RANGED_WEAPONS,
    GUNS,
    REST_ACTIONS,
  } from '@/data'
  import type { SkillId } from '@/data/types'
  import type { Character, TrackerKey } from '@/rules/character'
  import { derivedStats, describeDice, trackerVisible } from '@/rules/stats'
  import { performBonus, skillAbilities, skillBonus } from '@/rules/skills'
  import { checkDie } from '@/rules/dice'
  import { useRoller } from '@/composables/roller'
  import AbilityButton from '@/components/AbilityButton.vue'

  const props = defineProps<{ character: Character }>()
  const c = computed(() => props.character)
  const s = computed(() => derivedStats(c.value))
  const roller = useRoller()
  const fatigue = computed(() => c.value.current.statuses.Fatigue ?? 0)

  type TrackKey = 'resolve' | 'armor' | 'mp' | 'fp'
  const show = (k: TrackerKey) => trackerVisible(c.value, k, s.value)
  const trackers = computed(() =>
    [
      { key: 'resolve' as TrackKey, label: 'Resolve', max: s.value.resolve.value, color: 'error' },
      { key: 'armor' as TrackKey, label: 'Armor', max: s.value.armor.value, color: 'primary' },
      show('mp') && {
        key: 'mp' as TrackKey,
        label: 'MP',
        max: s.value.mp.value,
        color: 'secondary',
      },
      show('fp') && { key: 'fp' as TrackKey, label: 'FP', max: s.value.fp.value, color: 'success' },
    ].filter(t => !!t)
  )

  const TRACKER_TOGGLES: { key: TrackerKey; label: string }[] = [
    { key: 'mp', label: 'Magic Points (MP)' },
    { key: 'fp', label: 'Focus Points (FP)' },
    { key: 'ire', label: 'Deft & Brutal Ire' },
    { key: 'influence', label: 'Influence' },
  ]
  function setShown(k: TrackerKey, v: boolean | null) {
    c.value.trackers[k] = !!v
  }
  function resetShown() {
    c.value.trackers = {}
  }

  const cur = (k: TrackKey, max: number) => c.value.current[k] ?? max
  function setCurrent(k: TrackKey, n: number) {
    // Healing from 0 Resolve resets the count of damage taken while dying.
    if (k === 'resolve' && n > 0 && cur('resolve', s.value.resolve.value) <= 0)
      c.value.current.dying = 0
    c.value.current[k] = n
  }
  function adjust(k: TrackKey, max: number, delta: number) {
    // Resolve, MP and FP can't go above max; Armor can go negative (+1D6 damage per point).
    const next = cur(k, max) + delta
    setCurrent(k, k === 'armor' ? Math.max(-99, next) : Math.min(max, Math.max(0, next)))
  }
  function setValue(k: TrackKey, v: string) {
    const n = Number(v)
    if (!Number.isNaN(n)) setCurrent(k, n)
  }

  // ---- Stamina dice pool: spend a die, it shrinks one size and returns; a spent D4 is gone.
  const pool = computed<number[]>(() => c.value.current.stamina ?? [...s.value.stamina.dice])
  const shrink = (d: number) => (d <= 4 ? 0 : d - 2)
  function spendDice(indexes: number[]) {
    const next = [...pool.value]
    for (const i of indexes) next[i] = shrink(next[i])
    c.value.current.stamina = next.filter(d => d > 0).sort((a, b) => b - a)
  }
  function spendDie(i: number) {
    const d = pool.value[i]
    roller.roll(`${c.value.name}: Stamina D${d}`, `1D${d}`)
    spendDice([i])
  }
  function refillStamina() {
    c.value.current.stamina = null
  }
  // Dodge: spend 2 Stamina dice per success on the attack (pp. 152-153). Dice aren't rolled.
  // The smallest dice are spent so the big ones stay for rolls.
  function dodge(successes: number) {
    const need = successes * 2
    if (pool.value.length < need) return
    const idx = pool.value.map((d, i) => ({ d, i })).sort((a, b) => a.d - b.d)
    spendDice(idx.slice(0, need).map(x => x.i))
  }

  // ---- Brace Armor: reduce Armor by 1 until end of scene (free for the first Fortify braces).
  const freeBracesLeft = computed(() =>
    Math.max(0, s.value.freeBraces.value - (c.value.current.braces ?? 0))
  )
  const armorNow = computed(() => cur('armor', s.value.armor.value))
  const canBrace = computed(
    () => freeBracesLeft.value > 0 || armorNow.value > 0 || c.value.ancestries.includes('colossus')
  )
  function brace() {
    if (!canBrace.value) return
    if (freeBracesLeft.value <= 0) setCurrent('armor', armorNow.value - 1)
    c.value.current.braces = (c.value.current.braces ?? 0) + 1
  }

  // ---- Dying: at 0 Resolve, taking damage on 3 separate rounds kills you (5 with Health 5).
  const deathAt = computed(() => ((c.value.skills.health ?? 0) >= 5 ? 5 : 3))
  const atZero = computed(() => cur('resolve', s.value.resolve.value) <= 0)

  // ---- FP and Influence (combat only).
  function refillFp() {
    c.value.current.fp = null
  }

  function clearScene() {
    const cs = c.value.current
    cs.armor = null
    cs.braces = 0
    cs.deftIre = cs.brutalIre = 0
    cs.influence = []
    cs.fp = 0
  }
  // End of a combat scene: Armor restores; Ire, FP and Influence empty; statuses (except
  // Fatigue) end. Being at 0 Resolve in the fight gives 1 Fatigue. Stamina and MP stay spent.
  function endScene() {
    const cs = c.value.current
    if (atZero.value || cs.dying) cs.statuses.Fatigue = (cs.statuses.Fatigue ?? 0) + 1
    clearScene()
    for (const k of Object.keys(cs.statuses)) if (k !== 'Fatigue') delete cs.statuses[k]
  }
  // Short rest: 1 rest action (two short rests a day). Restores Armor.
  const shortRestsLeft = computed(() => Math.max(0, 2 - (c.value.current.shortRests ?? 0)))
  function shortRest(action: string) {
    const cs = c.value.current
    cs.shortRests = (cs.shortRests ?? 0) + 1
    clearScene()
    if (action === 'Recover Strength') {
      refillStamina()
      if (s.value.mp.value > 0) {
        const b = skillBonus(c.value, 'arcana')
        roller.check(`${c.value.name}: Arcana (restore 2× total MP)`, {
          bonus: b.bonus,
          dice: b.dice,
          fatigue: fatigue.value,
        })
      }
    } else if (action === 'Recover Resolve') {
      const b = skillBonus(c.value, 'medicine')
      roller.check(`${c.value.name}: Medicine (heal Resolve equal to total)`, {
        bonus: b.bonus,
        dice: b.dice,
        fatigue: fatigue.value,
      })
    }
  }
  // Long rest: 3 rest actions; full Resolve, Stamina, MP and per rest / per day uses.
  function longRest() {
    const cs = c.value.current
    clearScene()
    cs.resolve = cs.stamina = cs.mp = cs.fp = null
    cs.dying = 0
    cs.shortRests = 0
    cs.statuses = {}
  }

  function statusCount(name: string) {
    return c.value.current.statuses[name] ?? 0
  }
  function bumpStatus(name: string, delta: number) {
    const stacking = STACKING_STATUSES.includes(name)
    const n = stacking ? Math.max(0, statusCount(name) + delta) : statusCount(name) ? 0 : 1
    if (n) c.value.current.statuses[name] = n
    else delete c.value.current.statuses[name]
  }

  function addDie(size: number) {
    if (c.value.current.influence.length < s.value.influence.value)
      c.value.current.influence.push(size)
  }
  function rollPool() {
    if (!c.value.current.influence.length) return
    const expr = c.value.current.influence.map(d => `1D${d}`).join('+')
    roller.roll(`${c.value.name}: Influence`, expr)
  }

  const skillRows = computed(() =>
    SKILLS.filter(sk => sk.id !== 'perform').map(sk => {
      const b = skillBonus(c.value, sk.id)
      const rank =
        sk.id === 'guns'
          ? Object.values(c.value.guns).filter(Boolean).length
          : c.value.skills[sk.id]
      return { id: sk.id, name: sk.name, rank, bonus: b.bonus, dice: b.dice }
    })
  )
  const fmt = (n: number) => (n >= 0 ? `+${n}` : `${n}`)

  function rollSkill(id: SkillId, name: string) {
    const b = skillBonus(c.value, id)
    roller.check(`${c.value.name}: ${name}`, {
      bonus: b.bonus,
      dice: b.dice,
      fatigue: fatigue.value,
    })
  }
  function rollPerform(i: number) {
    const p = c.value.performs[i]
    const b = performBonus(c.value, p)
    roller.check(`${c.value.name}: Perform (${p.name})`, {
      bonus: b.bonus,
      dice: b.dice,
      fatigue: fatigue.value,
    })
  }

  const weapons = computed(() =>
    c.value.weapons.map(w => {
      if (w.kind === 'melee') {
        const m = MELEE_WEAPONS.find(x => x.id === w.id)
        const base =
          m && /Two-Hand/.test(m.property)
            ? s.value.meleeDamage.twoHand
            : s.value.meleeDamage.oneHand
        return {
          name: m?.name ?? w.id,
          skill: 'offense' as SkillId,
          damage: `${base} ${m?.damage ?? ''}`,
          crit: m?.crit ?? '',
          extra: m?.property ?? '',
          honed: /Honed/.test(m?.property ?? ''),
        }
      }
      if (w.kind === 'ranged') {
        const r = RANGED_WEAPONS.find(x => x.id === w.id)
        return {
          name: r?.name ?? w.id,
          skill: 'offense' as SkillId,
          damage: r?.damage ?? '',
          crit: r?.crit ?? '',
          extra: `Range ${r?.range} · ${r?.property}`,
          honed: false,
        }
      }
      const g = GUNS.find(x => x.id === w.id)
      return {
        name: g?.name ?? w.id,
        skill: 'guns' as SkillId,
        damage: g?.damage ?? '',
        crit: g?.type ?? '',
        extra: `${g?.load} · ${g?.closeRange}/${g?.range} · ${g?.property}`,
        honed: false,
      }
    })
  )

  function attack(w: (typeof weapons.value)[number]) {
    const b = skillBonus(c.value, w.skill)
    roller.check(`${c.value.name}: attack with ${w.name}`, {
      bonus: b.bonus,
      dice: b.dice,
      fatigue: fatigue.value,
      isAttack: true,
      critOn: w.honed ? 11 : 12,
    })
  }
  function damage(w: (typeof weapons.value)[number]) {
    const expr =
      w.damage
        .match(/[\dD+\s-]+/g)
        ?.join('')
        .replace(/\s/g, '') || '0'
    roller.roll(`${c.value.name}: ${w.name} damage`, expr)
  }

  const abilities = computed(() => {
    const out: { source: string; name: string; usage?: string; text: string }[] = []
    for (const id of c.value.ancestries) {
      const a = ANCESTRY_BY_ID[id]
      if (a)
        out.push({
          source: `${a.name} ancestry`,
          name: a.ability.name,
          usage: a.ability.usage,
          text: a.ability.effect,
        })
    }
    for (const a of skillAbilities(c.value))
      out.push({
        source: a.skill,
        name: a.name,
        usage: [a.usage, a.range && `Range ${a.range}`].filter(Boolean).join(' • '),
        text: a.effect,
      })
    for (const t of c.value.talents) {
      const st = FIGHTING_STYLE_BY_ID[t.styleId]
      const talent = st?.talents.find(x => x.id === t.talentId)
      if (talent)
        out.push({ source: `${st.name} talent`, name: talent.name, text: talent.description })
    }
    for (const id of c.value.developments) {
      const d = DEVELOPMENT_BY_ID[id]
      if (d) out.push({ source: `Development · ${d.category}`, name: d.name, text: d.description })
    }
    return out
  })

  const abilityGroups = computed(() => {
    const groups: { label: string; items: typeof abilities.value }[] = []
    const label = (src: string) =>
      src.endsWith('ancestry')
        ? 'Ancestry'
        : src.endsWith('talent')
          ? 'Talents'
          : src.startsWith('Development')
            ? 'Developments'
            : 'Skills'
    for (const a of abilities.value) {
      const l = label(a.source)
      let g = groups.find(x => x.label === l)
      if (!g) groups.push((g = { label: l, items: [] }))
      g.items.push(a)
    }
    return groups
  })
</script>

<template>
  <v-row>
    <v-col
      cols="12"
      lg="7"
    >
      <v-card class="mb-4">
        <v-card-item title="Trackers">
          <template #append>
            <v-menu :close-on-content-click="false">
              <template #activator="{ props: p }">
                <v-btn
                  v-bind="p"
                  size="small"
                  variant="text"
                  prepend-icon="mdi-eye-settings-outline"
                  class="mr-2"
                >
                  Show
                </v-btn>
              </template>
              <v-card min-width="240">
                <v-card-text>
                  <v-checkbox
                    v-for="t in TRACKER_TOGGLES"
                    :key="t.key"
                    :model-value="show(t.key)"
                    :label="t.label"
                    @update:model-value="setShown(t.key, $event)"
                  />
                  <v-btn
                    size="small"
                    variant="text"
                    class="mt-2"
                    @click="resetShown"
                  >
                    Automatic
                  </v-btn>
                </v-card-text>
              </v-card>
            </v-menu>
            <v-tooltip
              text="End of a combat scene: Armor restores; Ire, FP and Influence empty; statuses (except Fatigue) end. 0 Resolve in the fight gives 1 Fatigue. Stamina and MP stay spent."
            >
              <template #activator="{ props: p }">
                <v-btn
                  v-bind="p"
                  size="small"
                  variant="tonal"
                  class="mr-2"
                  @click="endScene"
                >
                  End scene
                </v-btn>
              </template>
            </v-tooltip>
            <v-menu>
              <template #activator="{ props: p }">
                <v-btn
                  v-bind="p"
                  size="small"
                  variant="tonal"
                  class="mr-2"
                  :disabled="!shortRestsLeft"
                  append-icon="mdi-menu-down"
                >
                  Short rest ({{ shortRestsLeft }}/2)
                </v-btn>
              </template>
              <v-list
                density="compact"
                max-width="420"
              >
                <v-list-subheader>Take 1 rest action. Restores Armor.</v-list-subheader>
                <v-list-item
                  v-for="a in REST_ACTIONS"
                  :key="a.name"
                  :title="a.name"
                  :subtitle="a.effect"
                  lines="two"
                  @click="shortRest(a.name)"
                />
              </v-list>
            </v-menu>
            <v-tooltip
              text="3 rest actions. Fully restores Resolve, Stamina, MP, and per rest and per day uses."
            >
              <template #activator="{ props: p }">
                <v-btn
                  v-bind="p"
                  size="small"
                  variant="tonal"
                  color="primary"
                  @click="longRest"
                >
                  Long rest
                </v-btn>
              </template>
            </v-tooltip>
          </template>
        </v-card-item>
        <v-card-text>
          <div
            v-for="t in trackers"
            :key="t.key"
            class="d-flex align-center gap-2 mb-2"
          >
            <div
              style="width: 70px"
              class="text-subtitle-2"
            >
              {{ t.label }}
            </div>
            <v-btn
              icon="mdi-minus"
              size="x-small"
              variant="tonal"
              :aria-label="`Decrease ${t.label}`"
              @click="adjust(t.key, t.max, -1)"
            />
            <v-text-field
              :model-value="cur(t.key, t.max)"
              type="number"
              density="compact"
              variant="outlined"
              hide-details
              style="max-width: 90px"
              :aria-label="t.label"
              @update:model-value="setValue(t.key, $event)"
            />
            <v-btn
              icon="mdi-plus"
              size="x-small"
              variant="tonal"
              :aria-label="`Increase ${t.label}`"
              @click="adjust(t.key, t.max, 1)"
            />
            <v-progress-linear
              :model-value="t.max ? (100 * cur(t.key, t.max)) / t.max : 0"
              :color="t.color"
              height="10"
              rounded
              class="flex-grow-1"
            />
            <div
              class="text-caption"
              style="width: 40px"
            >
              / {{ t.max }}
            </div>
          </div>
          <div
            v-if="atZero"
            class="d-flex flex-wrap align-center gap-2 mb-2"
          >
            <v-chip
              color="error"
              variant="flat"
              prepend-icon="mdi-skull-outline"
            >
              Dying: damage taken {{ c.current.dying }}/{{ deathAt }}
            </v-chip>
            <v-btn
              icon="mdi-minus"
              size="x-small"
              variant="tonal"
              aria-label="Decrease damage taken while dying"
              @click="c.current.dying = Math.max(0, c.current.dying - 1)"
            />
            <v-btn
              icon="mdi-plus"
              size="x-small"
              variant="tonal"
              aria-label="Increase damage taken while dying"
              @click="c.current.dying = Math.min(deathAt, c.current.dying + 1)"
            />
            <span class="text-caption text-medium-emphasis">
              At 0 Resolve your turn is skipped. Healing resets the count.
            </span>
          </div>
          <div class="d-flex flex-wrap align-center gap-2 mt-3">
            <div
              class="text-subtitle-2"
              style="width: 70px"
            >
              Stamina
            </div>
            <v-tooltip
              v-for="(d, i) in pool"
              :key="`${i}-${d}`"
              :text="
                d > 4
                  ? `Spend: roll D${d}, it returns as D${d - 2}`
                  : 'Spend: roll D4, it is gone until refilled'
              "
              location="top"
            >
              <template #activator="{ props: p }">
                <v-chip
                  v-bind="p"
                  color="secondary"
                  variant="flat"
                  class="die-chip"
                  :aria-label="`Spend Stamina D${d}`"
                  @click="spendDie(i)"
                >
                  D{{ d }}
                </v-chip>
              </template>
            </v-tooltip>
            <span
              v-if="!pool.length"
              class="text-caption text-medium-emphasis"
            >
              Empty
            </span>
            <v-menu>
              <template #activator="{ props: p }">
                <v-btn
                  v-bind="p"
                  size="small"
                  variant="tonal"
                  prepend-icon="mdi-shield-half-full"
                  :disabled="pool.length < 2"
                >
                  Dodge
                </v-btn>
              </template>
              <v-list density="compact">
                <v-list-subheader>2 Stamina dice per success on the attack</v-list-subheader>
                <v-list-item
                  v-for="n in Math.floor(pool.length / 2)"
                  :key="n"
                  :title="`${n} success${n > 1 ? 'es' : ''} (spend ${n * 2} dice)`"
                  @click="dodge(n)"
                />
              </v-list>
            </v-menu>
            <v-tooltip
              :text="`Reduce Armor by 1 until end of scene; set damage dice to their lowest side.${s.freeBraces.value ? ` First ${s.freeBraces.value} per scene free (${freeBracesLeft} left).` : ''}`"
            >
              <template #activator="{ props: p }">
                <v-btn
                  v-bind="p"
                  size="small"
                  variant="tonal"
                  prepend-icon="mdi-shield-outline"
                  :disabled="!canBrace"
                  @click="brace"
                >
                  Brace armor{{ freeBracesLeft ? ` (${freeBracesLeft} free)` : '' }}
                </v-btn>
              </template>
            </v-tooltip>
            <v-btn
              size="small"
              variant="text"
              :disabled="c.current.stamina == null"
              @click="refillStamina"
            >
              Refill
            </v-btn>
            <span class="text-caption text-medium-emphasis">
              Full: {{ describeDice(s.stamina.dice) }}
            </span>
          </div>
          <div
            v-if="show('fp')"
            class="d-flex flex-wrap align-center gap-2 mt-3"
          >
            <div
              class="text-subtitle-2"
              style="width: 70px"
            />
            <v-btn
              size="small"
              variant="text"
              prepend-icon="mdi-refresh"
              @click="refillFp"
            >
              Refill FP (full round without spending)
            </v-btn>
          </div>
          <div
            v-if="show('ire')"
            class="d-flex flex-wrap align-center gap-2 mt-3"
          >
            <div
              class="text-subtitle-2"
              style="width: 70px"
            >
              Ire
            </div>
            <v-chip>Deft {{ c.current.deftIre }}/{{ s.deftIre.value }}</v-chip>
            <v-btn
              icon="mdi-minus"
              size="x-small"
              variant="tonal"
              aria-label="Decrease Deft Ire"
              @click="c.current.deftIre = Math.max(0, c.current.deftIre - 1)"
            />
            <v-btn
              icon="mdi-plus"
              size="x-small"
              variant="tonal"
              aria-label="Increase Deft Ire"
              @click="c.current.deftIre = Math.min(s.deftIre.value, c.current.deftIre + 1)"
            />
            <v-chip class="ml-2">Brutal {{ c.current.brutalIre }}/{{ s.brutalIre.value }}</v-chip>
            <v-btn
              icon="mdi-minus"
              size="x-small"
              variant="tonal"
              aria-label="Decrease Brutal Ire"
              @click="c.current.brutalIre = Math.max(0, c.current.brutalIre - 1)"
            />
            <v-btn
              icon="mdi-plus"
              size="x-small"
              variant="tonal"
              aria-label="Increase Brutal Ire"
              @click="c.current.brutalIre = Math.min(s.brutalIre.value, c.current.brutalIre + 1)"
            />
          </div>
          <div
            v-if="show('influence')"
            class="d-flex flex-wrap align-center gap-2 mt-3"
          >
            <div
              class="text-subtitle-2"
              style="width: 70px"
            >
              Influence
            </div>
            <v-chip
              v-for="(d, i) in c.current.influence"
              :key="i"
              closable
              @click:close="c.current.influence.splice(i, 1)"
              @click="c.current.influence[i] = Math.min(12, d + 2)"
            >
              D{{ d }}
            </v-chip>
            <span class="text-caption">
              {{ c.current.influence.length }}/{{ s.influence.value }}
            </span>
            <v-menu>
              <template #activator="{ props: p }">
                <v-btn
                  v-bind="p"
                  size="small"
                  variant="tonal"
                  :disabled="c.current.influence.length >= s.influence.value"
                >
                  Add die
                </v-btn>
              </template>
              <v-list density="compact">
                <v-list-item
                  v-for="d in [4, 6, 8, 10, 12]"
                  :key="d"
                  :title="`D${d}`"
                  @click="addDie(d)"
                />
              </v-list>
            </v-menu>
            <v-btn
              size="small"
              variant="tonal"
              :disabled="!c.current.influence.length"
              @click="rollPool"
            >
              Roll pool
            </v-btn>
          </div>
        </v-card-text>
      </v-card>

      <v-card
        class="mb-4"
        title="Statuses"
        :subtitle="
          fatigue
            ? `Fatigue ${fatigue}: skill checks roll D${checkDie(fatigue)}`
            : 'Click to toggle; stacking statuses count up.'
        "
      >
        <v-card-text class="d-flex flex-wrap gap-2">
          <v-tooltip
            v-for="st in STATUS_EFFECTS"
            :key="st.name"
            :text="st.effect"
            location="top"
          >
            <template #activator="{ props: p }">
              <v-chip
                v-bind="p"
                :color="statusCount(st.name) ? 'warning' : undefined"
                :variant="statusCount(st.name) ? 'flat' : 'outlined'"
                @click="bumpStatus(st.name, 1)"
                @contextmenu.prevent="bumpStatus(st.name, -1)"
              >
                {{ st.name }}
                <span
                  v-if="STACKING_STATUSES.includes(st.name) && statusCount(st.name)"
                  class="ml-1"
                >
                  ×{{ statusCount(st.name) }}
                </span>
                <v-icon
                  v-if="statusCount(st.name) && STACKING_STATUSES.includes(st.name)"
                  end
                  icon="mdi-minus-circle-outline"
                  @click.stop="bumpStatus(st.name, -1)"
                />
              </v-chip>
            </template>
          </v-tooltip>
        </v-card-text>
      </v-card>

      <v-card title="Weapons">
        <v-list density="compact">
          <v-list-item
            v-for="(w, i) in weapons"
            :key="i"
            :title="w.name"
            :subtitle="`${w.damage} · crit ${w.crit} · ${w.extra}`"
            lines="two"
          >
            <template #append>
              <v-btn
                size="small"
                variant="tonal"
                class="mr-1"
                @click="attack(w)"
              >
                Attack
              </v-btn>
              <v-btn
                size="small"
                variant="text"
                @click="damage(w)"
              >
                Damage
              </v-btn>
            </template>
          </v-list-item>
          <v-list-item
            v-if="!weapons.length"
            title="No weapons yet"
            subtitle="Add some in the Gear tab."
          />
        </v-list>
      </v-card>
    </v-col>

    <v-col
      cols="12"
      lg="5"
    >
      <v-card
        class="mb-4"
        title="Skill checks"
        :subtitle="`1D${checkDie(fatigue)} + bonus · 5 points per success`"
      >
        <v-list density="compact">
          <v-list-item
            v-for="r in skillRows"
            :key="r.id"
            :title="r.name"
            @click="rollSkill(r.id, r.name)"
          >
            <template #append>
              <span class="text-caption text-medium-emphasis mr-3">rank {{ r.rank }}</span>
              <v-chip
                size="small"
                :color="r.rank ? 'primary' : undefined"
                variant="tonal"
              >
                {{ fmt(r.bonus) }}{{ r.dice > 1 ? ' · 2D' : '' }}
              </v-chip>
            </template>
          </v-list-item>
          <v-list-item
            v-for="(p, i) in c.performs"
            :key="p.id"
            :title="`Perform (${p.name || '?'})`"
            @click="rollPerform(i)"
          >
            <template #append>
              <span class="text-caption text-medium-emphasis mr-3">rank {{ p.rank }}</span>
              <v-chip
                size="small"
                color="primary"
                variant="tonal"
              >
                {{ fmt(performBonus(c, p).bonus) }}
              </v-chip>
            </template>
          </v-list-item>
        </v-list>
      </v-card>

      <v-card
        title="Abilities & features"
        subtitle="Click one to see how it's used."
      >
        <v-card-text>
          <div
            v-for="group in abilityGroups"
            :key="group.label"
            class="mb-3"
          >
            <div class="text-subtitle-2 mb-1">{{ group.label }}</div>
            <div class="d-flex flex-wrap gap-2">
              <AbilityButton
                v-for="(a, i) in group.items"
                :key="i"
                :name="a.name"
                :usage="a.usage"
                :effect="a.text"
                :source="a.source"
              />
            </div>
          </div>
          <div v-if="!abilities.length">Choose an ancestry to get your first ability.</div>
        </v-card-text>
      </v-card>
    </v-col>
  </v-row>
</template>
