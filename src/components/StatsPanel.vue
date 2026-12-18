<script setup lang="ts">
  import { computed, ref } from 'vue'
  import type { Character } from '@/rules/character'
  import { rollDice } from '@/rules/dice'
  import { derivedStats, type Stat } from '@/rules/stats'

  const props = defineProps<{ character: Character }>()
  const c = computed(() => props.character)
  const s = computed(() => derivedStats(c.value))
  const showStamina = ref(false)

  const tiles = computed(() => [
    {
      key: 'stamina',
      label: 'Max Stamina',
      icon: 'mdi-heart-outline',
      stat: s.value.stamina as Stat,
    },
    { key: 'speed', label: 'Speed', icon: 'mdi-run', stat: s.value.speed },
    { key: 'dodge', label: 'Dodge', icon: 'mdi-shield-half-full', stat: s.value.dodge },
    { key: 'armor', label: 'Armor', icon: 'mdi-shield-outline', stat: s.value.armor },
    { key: 'mp', label: 'Max MP', icon: 'mdi-auto-fix', stat: s.value.mp },
    { key: 'carry', label: 'Carry load', icon: 'mdi-bag-personal-outline', stat: s.value.carry },
  ])

  function rollStamina(onlyMissing: boolean) {
    for (const d of s.value.stamina.dice) {
      if (onlyMissing && d.rolled) continue
      c.value.rolls[d.key] = { dice: d.dice, total: rollDice(d.dice).total }
    }
  }

  const unrolled = computed(() => s.value.stamina.dice.filter(d => !d.rolled).length)
</script>

<template>
  <div>
    <v-row dense>
      <v-col
        v-for="t in tiles"
        :key="t.key"
        cols="6"
        sm="4"
        md="2"
      >
        <v-tooltip location="bottom">
          <template #activator="{ props: p }">
            <v-card
              v-bind="p"
              class="pa-3 text-center"
              height="100%"
              @click="t.key === 'stamina' ? (showStamina = true) : undefined"
            >
              <v-icon
                :icon="t.icon"
                size="small"
                class="mb-1"
              />
              <div class="stat-value">{{ t.stat.value }}</div>
              <div class="text-caption text-medium-emphasis">{{ t.label }}</div>
              <v-chip
                v-if="t.key === 'stamina' && unrolled"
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
        </v-tooltip>
      </v-col>
    </v-row>
    <div class="d-flex flex-wrap gap-2 mt-3 text-body-2">
      <v-chip size="small">Size {{ s.size }}</v-chip>
      <v-chip size="small">AP {{ s.ap }}</v-chip>
      <v-chip size="small">Deft Ire {{ s.deftIre }} · Brutal Ire {{ s.brutalIre }}</v-chip>
      <v-chip size="small">Dice Pool {{ s.dicePool }}</v-chip>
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
    </div>

    <v-dialog
      v-model="showStamina"
      max-width="520"
    >
      <v-card
        title="Maximum Stamina"
        subtitle="Dice are rolled once and kept. Unrolled dice count as their average."
      >
        <v-card-text>
          <v-table density="compact">
            <tbody>
              <tr
                v-for="l in s.stamina.lines"
                :key="l.label"
              >
                <td>{{ l.label }}</td>
                <td class="text-right">{{ l.value }}</td>
              </tr>
              <tr>
                <td class="font-weight-bold">Total</td>
                <td class="text-right font-weight-bold">{{ s.stamina.value }}</td>
              </tr>
            </tbody>
          </v-table>
        </v-card-text>
        <v-card-actions>
          <v-btn
            v-if="unrolled"
            color="primary"
            variant="flat"
            @click="rollStamina(true)"
          >
            Roll {{ unrolled }} unrolled
          </v-btn>
          <v-btn
            variant="tonal"
            @click="rollStamina(false)"
          >
            Reroll all
          </v-btn>
          <v-spacer />
          <v-btn @click="showStamina = false">Close</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>
