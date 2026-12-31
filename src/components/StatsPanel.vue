<script setup lang="ts">
  import { computed, ref } from 'vue'
  import type { Character, OverridableStat } from '@/rules/character'
  import { rollDice } from '@/rules/dice'
  import {
    derivedStats,
    describeDice,
    diceList,
    feet,
    trackerVisible,
    type OverStat,
  } from '@/rules/stats'

  // `editable`: on the finished sheet, let the player set maximums by hand.
  const props = defineProps<{ character: Character; editable?: boolean }>()
  const c = computed(() => props.character)
  const s = computed(() => derivedStats(c.value))
  const showResolve = ref(false)
  const showStamina = ref(false)
  const staminaDraft = ref('')
  const editing = ref<{ key: OverridableStat; label: string; stat: OverStat } | null>(null)
  const draft = ref<number | null>(null)

  interface Tile {
    key: OverridableStat
    label: string
    icon: string
    stat: OverStat
    text?: string
  }

  const tiles = computed<Tile[]>(() => {
    const out: Tile[] = [
      { key: 'resolve', label: 'Max Resolve', icon: 'mdi-heart-outline', stat: s.value.resolve },
      {
        key: 'speed',
        label: 'Speed',
        icon: 'mdi-run',
        stat: s.value.speed,
        text: feet(s.value.speed.value),
      },
      { key: 'armor', label: 'Armor', icon: 'mdi-shield-outline', stat: s.value.armor },
      {
        key: 'carry',
        label: 'Carry load',
        icon: 'mdi-bag-personal-outline',
        stat: s.value.carry,
      },
    ]
    if (trackerVisible(c.value, 'mp', s.value))
      out.push({ key: 'mp', label: 'Max MP', icon: 'mdi-auto-fix', stat: s.value.mp })
    if (trackerVisible(c.value, 'fp', s.value))
      out.push({ key: 'fp', label: 'Max FP', icon: 'mdi-flash-outline', stat: s.value.fp })
    if (trackerVisible(c.value, 'ire', s.value)) {
      out.push({ key: 'deftIre', label: 'Deft Ire', icon: 'mdi-fire', stat: s.value.deftIre })
      out.push({ key: 'brutalIre', label: 'Brutal Ire', icon: 'mdi-fire', stat: s.value.brutalIre })
    }
    if (trackerVisible(c.value, 'influence', s.value))
      out.push({
        key: 'influence',
        label: 'Influence dice',
        icon: 'mdi-dice-multiple-outline',
        stat: s.value.influence,
      })
    return out
  })

  function open(t: Tile) {
    if (t.key === 'resolve' && !props.editable) {
      showResolve.value = true
      return
    }
    if (!props.editable) return
    editing.value = { key: t.key, label: t.label, stat: t.stat }
    draft.value = t.stat.value
  }

  function save() {
    if (!editing.value) return
    const v = draft.value
    if (v == null || Number.isNaN(Number(v)) || Number(v) === editing.value.stat.computed)
      delete c.value.overrides[editing.value.key]
    else c.value.overrides[editing.value.key] = Number(v)
    editing.value = null
  }

  function reset() {
    if (editing.value) delete c.value.overrides[editing.value.key]
    editing.value = null
  }

  function rollResolve(onlyMissing: boolean) {
    for (const d of s.value.resolve.dice) {
      if (onlyMissing && d.rolled) continue
      c.value.rolls[d.key] = { dice: d.dice, total: rollDice(d.dice).total }
    }
  }

  const unrolled = computed(() => s.value.resolve.dice.filter(d => !d.rolled).length)

  function openStamina() {
    staminaDraft.value = c.value.staminaOverride ?? ''
    showStamina.value = true
  }
  const staminaDraftValid = computed(
    () => !staminaDraft.value.trim() || diceList(staminaDraft.value).length > 0
  )
  function saveStamina() {
    if (!staminaDraftValid.value) return
    const v = staminaDraft.value.trim()
    c.value.staminaOverride = v ? v : null
    c.value.current.stamina = null
    showStamina.value = false
  }
</script>

<template>
  <div>
    <v-row dense>
      <v-col
        cols="12"
        sm="8"
        md="6"
        lg="4"
      >
        <v-tooltip location="bottom">
          <template #activator="{ props: p }">
            <v-card
              v-bind="p"
              class="pa-3 text-center"
              height="100%"
              :aria-label="`Stamina dice ${describeDice(s.stamina.dice)}, click for details`"
              @click="openStamina"
            >
              <v-icon
                icon="mdi-dice-multiple"
                size="small"
                color="secondary"
                class="mb-1"
              />
              <div class="stat-value">{{ describeDice(s.stamina.dice) }}</div>
              <div class="text-caption text-medium-emphasis">
                Stamina dice
                <v-icon
                  v-if="s.stamina.overridden"
                  icon="mdi-pencil"
                  size="x-small"
                  color="warning"
                  aria-label="set by hand"
                />
              </div>
            </v-card>
          </template>
          <div
            v-for="l in s.stamina.lines"
            :key="l.label"
          >
            {{ l.label }}: {{ l.dice }}
          </div>
          <div class="mt-1 font-italic">
            Spend a die to add it to a roll. It shrinks one size and returns; a spent D4 is gone
            until refilled.
          </div>
        </v-tooltip>
      </v-col>
      <v-col
        v-for="t in tiles"
        :key="t.key"
        cols="6"
        sm="4"
        md="3"
        lg="2"
      >
        <v-tooltip location="bottom">
          <template #activator="{ props: p }">
            <v-card
              v-bind="p"
              class="pa-3 text-center"
              height="100%"
              :aria-label="`${t.label} ${t.stat.value}${editable ? ', click to edit' : ''}`"
              @click="open(t)"
            >
              <v-icon
                :icon="t.icon"
                size="small"
                color="secondary"
                class="mb-1"
              />
              <div class="stat-value">{{ t.text ?? t.stat.value }}</div>
              <div class="text-caption text-medium-emphasis">
                {{ t.label }}
                <v-icon
                  v-if="t.stat.overridden"
                  icon="mdi-pencil"
                  size="x-small"
                  color="warning"
                  aria-label="set by hand"
                />
              </div>
              <v-chip
                v-if="t.key === 'resolve' && unrolled"
                size="x-small"
                color="warning"
                class="mt-1"
              >
                {{ unrolled }} unrolled
              </v-chip>
            </v-card>
          </template>
          <div
            v-for="l in t.stat.lines"
            :key="l.label"
          >
            {{ l.label }}: {{ l.value >= 0 ? '+' : '' }}{{ l.value }}
          </div>
          <div
            v-if="editable"
            class="mt-1 font-italic"
          >
            Click to set by hand.
          </div>
        </v-tooltip>
      </v-col>
    </v-row>
    <div class="d-flex flex-wrap gap-2 mt-3 text-body-2">
      <v-chip size="small">Size {{ s.size }}</v-chip>
      <v-chip size="small">Tech Level {{ s.techUsed }}/{{ s.techCapacity }}</v-chip>
      <v-chip size="small">
        Melee {{ s.meleeDamage.oneHand }} / {{ s.meleeDamage.twoHand }} (2H)
      </v-chip>
      <v-chip
        size="small"
        :color="s.carried.value > s.carry.value ? 'warning' : undefined"
      >
        Carrying {{ s.carried.value }}/{{ s.carry.value }}
      </v-chip>
      <v-chip
        v-if="s.freeBraces.value"
        size="small"
      >
        Free braces {{ s.freeBraces.value }}/scene
      </v-chip>
      <v-chip
        v-if="editable"
        size="small"
        variant="outlined"
        prepend-icon="mdi-dice-multiple-outline"
        @click="showResolve = true"
      >
        Resolve dice
      </v-chip>
    </div>

    <v-dialog
      :model-value="!!editing"
      max-width="460"
      @update:model-value="editing = null"
    >
      <v-card v-if="editing">
        <v-card-title>{{ editing.label }}</v-card-title>
        <v-card-subtitle>
          Calculated: {{ editing.stat.computed }}. Set your own value if your GM allows it or
          something isn't automated.
        </v-card-subtitle>
        <v-card-text>
          <v-text-field
            v-model.number="draft"
            type="number"
            :label="`${editing.label} (set by hand)`"
            autofocus
            @keydown.enter="save"
          />
        </v-card-text>
        <v-card-actions>
          <v-btn
            v-if="editing.stat.overridden"
            variant="text"
            @click="reset"
          >
            Use calculated ({{ editing.stat.computed }})
          </v-btn>
          <v-spacer />
          <v-btn @click="editing = null">Cancel</v-btn>
          <v-btn
            color="primary"
            variant="flat"
            @click="save"
          >
            Save
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog
      v-model="showStamina"
      max-width="520"
    >
      <v-card
        title="Stamina dice"
        subtitle="From your armor (or clothes) and shield. Fills at the start of the day."
      >
        <v-card-text>
          <v-table density="compact">
            <tbody>
              <tr
                v-for="l in s.stamina.lines"
                :key="l.label"
              >
                <td>{{ l.label }}</td>
                <td class="text-right">{{ l.dice }}</td>
              </tr>
              <tr>
                <td class="font-weight-bold">Pool</td>
                <td class="text-right font-weight-bold">{{ describeDice(s.stamina.dice) }}</td>
              </tr>
            </tbody>
          </v-table>
          <v-text-field
            v-if="editable"
            v-model="staminaDraft"
            class="mt-4"
            label="Set the pool by hand (e.g. 4D6 + 1D8)"
            hint="Leave empty to use your armor and shield."
            persistent-hint
            :error-messages="staminaDraftValid ? [] : ['Write dice like 4D6 + 1D8']"
            @keydown.enter="saveStamina"
          />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="showStamina = false">Close</v-btn>
          <v-btn
            v-if="editable"
            color="primary"
            variant="flat"
            :disabled="!staminaDraftValid"
            @click="saveStamina"
          >
            Save
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog
      v-model="showResolve"
      max-width="520"
    >
      <v-card
        title="Maximum Resolve"
        subtitle="Dice are rolled once and kept. Unrolled dice count as their average."
      >
        <v-card-text>
          <v-table density="compact">
            <tbody>
              <tr
                v-for="l in s.resolve.lines"
                :key="l.label"
              >
                <td>{{ l.label }}</td>
                <td class="text-right">{{ l.value }}</td>
              </tr>
              <tr>
                <td class="font-weight-bold">Total</td>
                <td class="text-right font-weight-bold">{{ s.resolve.value }}</td>
              </tr>
            </tbody>
          </v-table>
        </v-card-text>
        <v-card-actions>
          <v-btn
            v-if="unrolled"
            color="primary"
            variant="flat"
            @click="rollResolve(true)"
          >
            Roll {{ unrolled }} unrolled
          </v-btn>
          <v-btn
            variant="tonal"
            @click="rollResolve(false)"
          >
            Reroll all
          </v-btn>
          <v-spacer />
          <v-btn @click="showResolve = false">Close</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>
