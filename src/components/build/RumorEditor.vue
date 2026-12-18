<script setup lang="ts">
  import { computed } from 'vue'
  import { RUMORS, RUMOR_RULES } from '@/data'
  import type { Character } from '@/rules/character'
  import { rollDie } from '@/rules/dice'

  const props = defineProps<{ character: Character }>()
  const c = computed(() => props.character)

  function rollRumor(i: number) {
    // Rumor i uses table i+1 (three tables of 12).
    const table = (i % 3) + 1
    const n = rollDie(12)
    const r = RUMORS.find(x => x.table === table && x.roll === n)
    if (r) c.value.rumors[i].text = r.text
  }

  function setTrue(i: number) {
    c.value.rumors.forEach((r, j) => (r.isTrue = i === j))
  }

  function randomTrue() {
    setTrue(rollDie(c.value.rumors.length) - 1)
  }
</script>

<template>
  <div>
    <p
      v-for="t in RUMOR_RULES"
      :key="t"
      class="text-body-2 text-medium-emphasis mb-2"
    >
      {{ t }}
    </p>
    <v-card
      v-for="(r, i) in c.rumors"
      :key="i"
      class="mb-3"
      variant="outlined"
    >
      <v-card-text class="d-flex align-center gap-2">
        <v-textarea
          v-model="r.text"
          :label="`Rumor ${i + 1}`"
          rows="1"
          auto-grow
        />
        <v-btn
          icon="mdi-dice-d10-outline"
          variant="text"
          :aria-label="`Roll rumor ${i + 1} on table ${(i % 3) + 1}`"
          :title="`Roll on table ${(i % 3) + 1}`"
          @click="rollRumor(i)"
        />
        <v-btn
          :color="r.isTrue ? 'success' : undefined"
          :variant="r.isTrue ? 'flat' : 'outlined'"
          size="small"
          @click="setTrue(i)"
        >
          {{ r.isTrue ? 'True' : 'False' }}
        </v-btn>
      </v-card-text>
    </v-card>
    <v-btn
      variant="tonal"
      prepend-icon="mdi-shuffle-variant"
      @click="randomTrue"
    >
      Pick the true rumor at random
    </v-btn>
    <div class="text-caption text-medium-emphasis mt-2">
      Keep which rumor is true secret from the other players if you like.
    </div>
  </div>
</template>
