<script setup lang="ts">
  import { computed } from 'vue'
  import { BACKGROUNDS, BACKGROUND_RULES } from '@/data'
  import type { Character } from '@/rules/character'

  const props = defineProps<{ character: Character }>()
  const c = computed(() => props.character)

  const count = (id: string) => c.value.backgrounds.filter(b => b === id).length

  function add(id: string) {
    c.value.backgrounds.push(id)
  }

  function remove(id: string) {
    const i = c.value.backgrounds.lastIndexOf(id)
    if (i >= 0) c.value.backgrounds.splice(i, 1)
  }

  const maxTimes = (repeatable?: boolean) => (repeatable ? 2 : 1)
</script>

<template>
  <div>
    <p
      v-for="t in BACKGROUND_RULES.text"
      :key="t"
      class="text-body-2 text-medium-emphasis mb-2"
    >
      {{ t }}
    </p>
    <v-alert
      type="info"
      variant="tonal"
      density="compact"
      class="mb-4"
    >
      {{ c.backgrounds.length }} chosen · first is free, each extra costs
      {{ BACKGROUND_RULES.extraBackgroundCost }} SP.
    </v-alert>
    <v-row dense>
      <v-col
        v-for="b in BACKGROUNDS"
        :key="b.id"
        cols="12"
        md="6"
        xl="4"
      >
        <v-card
          :variant="count(b.id) ? 'flat' : 'outlined'"
          :color="count(b.id) ? 'surface-variant' : undefined"
          height="100%"
        >
          <v-card-item>
            <v-card-title class="text-subtitle-1">
              {{ b.name }}
              <v-chip
                v-if="count(b.id) > 1"
                size="x-small"
                color="primary"
                class="ml-1"
              >
                ×{{ count(b.id) }}
              </v-chip>
            </v-card-title>
            <v-card-subtitle>
              {{ b.roll }}{{ b.repeatable ? ' · can be taken twice' : '' }}
            </v-card-subtitle>
            <template #append>
              <v-btn
                v-if="count(b.id)"
                icon="mdi-minus"
                size="small"
                variant="text"
                :aria-label="`Remove ${b.name}`"
                @click="remove(b.id)"
              />
              <v-btn
                v-if="count(b.id) < maxTimes(b.repeatable)"
                icon="mdi-plus"
                size="small"
                :variant="count(b.id) ? 'text' : 'tonal'"
                color="primary"
                :aria-label="`Add ${b.name}`"
                @click="add(b.id)"
              />
            </template>
          </v-card-item>
          <v-card-text class="pt-0">{{ b.text }}</v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>
