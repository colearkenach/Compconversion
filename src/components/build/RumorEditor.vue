<script setup lang="ts">
  import { computed } from 'vue'
  import { RUMORS, RUMOR_RULES } from '@/data'
  import type { Character } from '@/rules/character'
  import { rollDie } from '@/rules/dice'
  import InfoTip from '@/components/InfoTip.vue'

  const props = defineProps<{ character: Character }>()
  const c = computed(() => props.character)

  function rollRumor(i: number) {
    // Roll 1D12 twice: the first die picks the table (1-4, 5-8, 9-12), the second the row.
    const table = Math.ceil(rollDie(12) / 4)
    const r = RUMORS.find(x => x.table === table && x.roll === rollDie(12))
    if (r) c.value.rumors[i].text = r.text
  }

  function addRumor() {
    c.value.rumors.push({ text: '', isTrue: false })
  }

  function randomTrue() {
    const n = rollDie(c.value.rumors.length) - 1
    c.value.rumors.forEach((r, i) => (r.isTrue = i === n))
  }
</script>

<template>
  <div>
    <div class="d-flex align-center mb-3">
      <h2 class="text-h6">Rumors</h2>
      <InfoTip :text="RUMOR_RULES" />
      <v-spacer />
      <v-btn
        variant="text"
        size="small"
        prepend-icon="mdi-shuffle-variant"
        @click="randomTrue"
      >
        Pick one true at random
      </v-btn>
    </div>
    <div
      v-for="(r, i) in c.rumors"
      :key="i"
      class="item-row mb-3"
    >
      <div class="item-controls">
        <v-btn
          icon="mdi-minus"
          size="x-small"
          variant="tonal"
          :aria-label="`Remove rumor ${i + 1}`"
          :disabled="c.rumors.length <= 1"
          @click="c.rumors.splice(i, 1)"
        />
      </div>
      <v-card class="item-body">
        <v-card-text class="d-flex align-center gap-2">
          <v-textarea
            v-model="r.text"
            :label="`Rumor ${i + 1}`"
            rows="1"
            auto-grow
          />
          <v-tooltip :text="`Roll on rumor table ${(i % 3) + 1}`">
            <template #activator="{ props: p }">
              <v-btn
                v-bind="p"
                icon="mdi-dice-d12-outline"
                variant="text"
                color="primary"
                :aria-label="`Roll rumor ${i + 1} on table ${(i % 3) + 1}`"
                @click="rollRumor(i)"
              />
            </template>
          </v-tooltip>
          <v-checkbox
            v-model="r.isTrue"
            label="True"
            class="flex-grow-0"
          />
        </v-card-text>
      </v-card>
    </div>
    <div class="item-row">
      <div class="item-controls">
        <v-btn
          icon="mdi-plus"
          size="x-small"
          color="primary"
          variant="flat"
          aria-label="Add a rumor"
          @click="addRumor"
        />
      </div>
      <div class="item-body text-medium-emphasis pt-2">Add another rumor</div>
    </div>
  </div>
</template>
