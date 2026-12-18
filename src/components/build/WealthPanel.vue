<script setup lang="ts">
  import { computed } from 'vue'
  import { STARTING_WEALTH_RULES } from '@/data'
  import type { Character } from '@/rules/character'
  import { skillPointBudget } from '@/rules/budget'
  import { rollDice } from '@/rules/dice'
  import { startingWealth } from '@/rules/wealth'

  const props = defineProps<{ character: Character }>()
  const c = computed(() => props.character)
  const budget = computed(() => skillPointBudget(c.value))
  const wealth = computed(() => startingWealth(c.value, budget.value.remaining))
  const unrolled = computed(() => wealth.value.lines.filter(l => l.roll && !l.roll.rolled))

  function rollAll() {
    for (const l of wealth.value.lines) {
      if (l.roll)
        c.value.rolls[l.roll.key] = { dice: l.roll.dice, total: rollDice(l.roll.dice).total }
    }
  }

  function take() {
    c.value.coins.silver = wealth.value.total
  }
</script>

<template>
  <v-card title="Starting wealth">
    <v-card-text>
      <ul class="pl-4 mb-4 text-body-2 text-medium-emphasis">
        <li
          v-for="t in STARTING_WEALTH_RULES"
          :key="t"
        >
          {{ t }}
        </li>
      </ul>
      <div
        class="d-flex align-center gap-2 mb-4"
        style="max-width: 420px"
      >
        <v-text-field
          v-model.number="c.spToSilver"
          type="number"
          min="0"
          label="Skill Points to convert (1,000s each)"
          hint="Can't be recovered later"
          persistent-hint
        />
      </div>
      <v-table density="compact">
        <tbody>
          <tr
            v-for="l in wealth.lines"
            :key="l.label"
          >
            <td>{{ l.label }}</td>
            <td class="text-no-wrap text-medium-emphasis">
              <template v-if="l.roll">
                {{ l.roll.dice }}{{ l.multiplier && l.multiplier > 1 ? ` × ${l.multiplier}` : '' }}
                <span v-if="!l.roll.rolled">(average)</span>
              </template>
            </td>
            <td class="text-right">{{ l.value.toLocaleString() }}s</td>
          </tr>
          <tr>
            <td class="font-weight-bold">Total</td>
            <td></td>
            <td class="text-right font-weight-bold">{{ wealth.total.toLocaleString() }}s</td>
          </tr>
        </tbody>
      </v-table>
    </v-card-text>
    <v-card-actions>
      <v-btn
        variant="tonal"
        prepend-icon="mdi-dice-multiple-outline"
        @click="rollAll"
      >
        {{ unrolled.length ? 'Roll the dice' : 'Reroll' }}
      </v-btn>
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
