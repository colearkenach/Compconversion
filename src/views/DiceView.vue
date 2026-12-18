<script setup lang="ts">
  import { ref } from 'vue'
  import { checkDie } from '@/rules/dice'
  import { describeCheck, successLabel, useRoller } from '@/composables/roller'

  const roller = useRoller()
  const bonus = ref(0)
  const fatigue = ref(0)
  const advantage = ref(false)
  const attack = ref(false)
  const honed = ref(0)
  const expr = ref('2D6')

  function rollCheck() {
    roller.check(`Check ${bonus.value >= 0 ? '+' : ''}${bonus.value}`, {
      bonus: Number(bonus.value) || 0,
      dice: advantage.value ? 2 : 1,
      fatigue: Number(fatigue.value) || 0,
      isAttack: attack.value,
      critOn: 12 - (Number(honed.value) || 0),
    })
  }

  function rollExpr() {
    if (expr.value.trim()) roller.roll(expr.value, expr.value)
  }
</script>

<template>
  <v-container style="max-width: 1000px">
    <h1 class="text-h5 mb-4">Dice</h1>
    <v-row>
      <v-col
        cols="12"
        md="6"
      >
        <v-card
          title="Skill check"
          :subtitle="`Roll 1D${checkDie(fatigue)} + bonus. Every 5 points is a success.`"
        >
          <v-card-text class="d-flex flex-column gap-2">
            <v-text-field
              v-model.number="bonus"
              type="number"
              label="Bonus"
            />
            <v-text-field
              v-model.number="fatigue"
              type="number"
              min="0"
              label="Fatigue stacks"
              hint="Each stack shrinks the die one size (min D4)"
              persistent-hint
            />
            <v-switch
              v-model="advantage"
              label="Rank 4+ (roll 2 dice, keep the best)"
              color="primary"
              hide-details
              density="compact"
            />
            <v-switch
              v-model="attack"
              label="Attack roll (Critical Hit on 12)"
              color="primary"
              hide-details
              density="compact"
            />
            <v-text-field
              v-if="attack"
              v-model.number="honed"
              type="number"
              min="0"
              label="Honed stacks (lower the Critical Hit threshold)"
            />
          </v-card-text>
          <v-card-actions>
            <v-btn
              color="primary"
              variant="flat"
              size="large"
              prepend-icon="mdi-dice-d10-outline"
              @click="rollCheck"
            >
              Roll
            </v-btn>
          </v-card-actions>
        </v-card>
        <v-card
          class="mt-4"
          title="Any dice"
        >
          <v-card-text>
            <v-text-field
              v-model="expr"
              label="Expression"
              hint="e.g. 2D6+3, 1D6+1D8, 4D4"
              persistent-hint
              @keydown.enter="rollExpr"
            />
            <div class="d-flex flex-wrap gap-2 mt-3">
              <v-btn
                v-for="d in [4, 6, 8, 10, 12, 20]"
                :key="d"
                variant="tonal"
                size="small"
                @click="roller.roll(`1D${d}`, `1D${d}`)"
              >
                D{{ d }}
              </v-btn>
            </div>
          </v-card-text>
          <v-card-actions>
            <v-btn
              variant="flat"
              color="secondary"
              @click="rollExpr"
            >
              Roll expression
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
      <v-col
        cols="12"
        md="6"
      >
        <v-card title="History">
          <template #append>
            <v-btn
              variant="text"
              size="small"
              :disabled="!roller.state.log.length"
              @click="roller.clear()"
            >
              Clear
            </v-btn>
          </template>
          <v-list density="compact">
            <v-list-item
              v-if="!roller.state.log.length"
              title="No rolls yet"
            />
            <v-list-item
              v-for="e in roller.state.log"
              :key="e.id"
              :subtitle="e.label"
              lines="two"
            >
              <template #title>
                <template v-if="e.check">
                  <span
                    :class="
                      e.check.naturalOne ? 'text-error' : e.check.critical ? 'text-primary' : ''
                    "
                  >
                    {{ successLabel(e.check) }}
                  </span>
                  <span class="text-medium-emphasis text-body-2 ml-2">
                    {{ describeCheck(e.check) }}
                  </span>
                </template>
                <template v-else-if="e.roll">
                  {{ e.roll.total }}
                  <span class="text-medium-emphasis text-body-2 ml-2">
                    {{ e.roll.expr }}: [{{ e.roll.rolls.join(', ') }}]
                  </span>
                </template>
              </template>
            </v-list-item>
          </v-list>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>
