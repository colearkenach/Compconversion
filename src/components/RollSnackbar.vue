<script setup lang="ts">
  import { describeCheck, successLabel, useRoller } from '@/composables/roller'

  const { state } = useRoller()
</script>

<template>
  <v-snackbar
    v-model="state.show"
    :timeout="5000"
    location="bottom right"
    color="surface-variant"
    multi-line
  >
    <template v-if="state.last">
      <div class="text-caption text-medium-emphasis">{{ state.last.label }}</div>
      <template v-if="state.last.check">
        <div
          class="text-h6"
          :class="
            state.last.check.naturalOne
              ? 'text-error'
              : state.last.check.critical
                ? 'text-primary'
                : ''
          "
        >
          {{ successLabel(state.last.check) }}
        </div>
        <div class="text-body-2">{{ describeCheck(state.last.check) }}</div>
      </template>
      <template v-else-if="state.last.roll">
        <div class="text-h6">{{ state.last.roll.total }}</div>
        <div class="text-body-2">
          {{ state.last.roll.expr }}: [{{ state.last.roll.rolls.join(', ') }}]
        </div>
      </template>
    </template>
    <template #actions>
      <v-btn
        variant="text"
        @click="state.show = false"
      >
        Close
      </v-btn>
    </template>
  </v-snackbar>
</template>
