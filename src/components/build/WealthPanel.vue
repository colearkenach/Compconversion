<script setup lang="ts">
  import { computed } from 'vue'
  import { STARTING_WEALTH_RULES } from '@/data'
  import type { Character } from '@/rules/character'
  import { skillPointBudget } from '@/rules/budget'
  import { rollDice } from '@/rules/dice'
  import { startingWealth, type WealthLine } from '@/rules/wealth'
  import InfoTip from '@/components/InfoTip.vue'

  const props = defineProps<{ character: Character }>()
  const c = computed(() => props.character)
  const budget = computed(() => skillPointBudget(c.value))
  const wealth = computed(() => startingWealth(c.value, budget.value.remaining))
  const steps = computed(() => wealth.value.lines.filter(l => l.roll))
  const flat = computed(() => wealth.value.lines.filter(l => !l.roll))

  function rollStep(l: WealthLine) {
    if (l.roll)
      c.value.rolls[l.roll.key] = { dice: l.roll.dice, total: rollDice(l.roll.dice).total }
  }

  function take() {
    c.value.coins.silver = wealth.value.total
  }
</script>

<template>
  <v-card>
    <v-card-item>
      <v-card-title class="d-flex align-center">
        Starting wealth
        <InfoTip :text="STARTING_WEALTH_RULES" />
      </v-card-title>
      <v-card-subtitle>Roll each step, then take the total.</v-card-subtitle>
    </v-card-item>
    <v-card-text>
      <v-text-field
        v-model.number="c.spToSilver"
        type="number"
        min="0"
        label="Skill Points to turn into silver (1,000s each, can't be recovered)"
        class="mb-4"
        style="max-width: 480px"
      />

      <div
        v-for="(l, i) in steps"
        :key="l.roll!.key"
        class="item-row mb-2"
      >
        <div class="item-controls">
          <v-btn
            :color="l.roll!.rolled ? undefined : 'primary'"
            :variant="l.roll!.rolled ? 'tonal' : 'flat'"
            size="small"
            prepend-icon="mdi-dice-d12-outline"
            @click="rollStep(l)"
          >
            {{ l.roll!.rolled ? 'Reroll' : `Roll ${i + 1}` }}
          </v-btn>
        </div>
        <v-card class="item-body pa-3">
          <div class="d-flex flex-wrap align-center gap-2">
            <div class="flex-grow-1">
              <div class="font-weight-bold">
                Step {{ i + 1 }}: {{ l.roll!.dice
                }}{{ l.multiplier && l.multiplier > 1 ? ` × ${l.multiplier}` : '' }}
              </div>
              <div class="text-caption text-medium-emphasis">{{ l.label }}</div>
            </div>
            <div class="text-h6">
              {{ l.value.toLocaleString() }}s
              <span
                v-if="!l.roll!.rolled"
                class="text-caption text-medium-emphasis"
              >
                (average)
              </span>
            </div>
          </div>
        </v-card>
      </div>

      <v-table
        density="compact"
        class="mt-4"
      >
        <tbody>
          <tr
            v-for="l in flat"
            :key="l.label"
          >
            <td>{{ l.label }}</td>
            <td class="text-right">{{ l.value.toLocaleString() }}s</td>
          </tr>
          <tr>
            <td class="font-weight-bold">Total</td>
            <td class="text-right font-weight-bold">{{ wealth.total.toLocaleString() }}s</td>
          </tr>
        </tbody>
      </v-table>
    </v-card-text>
    <v-card-actions>
      <v-btn
        color="primary"
        variant="flat"
        @click="take"
      >
        Set my silver to {{ wealth.total.toLocaleString() }}s
      </v-btn>
    </v-card-actions>
  </v-card>
</template>
