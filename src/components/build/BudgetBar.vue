<script setup lang="ts">
  import { computed } from 'vue'
  import { skillPointBudget } from '@/rules/budget'
  import type { Character } from '@/rules/character'

  const props = defineProps<{ character: Character }>()
  const budget = computed(() => skillPointBudget(props.character))
  const color = computed(() =>
    budget.value.remaining < 0 ? 'error' : budget.value.remaining === 0 ? 'success' : 'primary'
  )
</script>

<template>
  <v-menu
    location="bottom end"
    :close-on-content-click="false"
  >
    <template #activator="{ props: p }">
      <v-chip
        v-bind="p"
        :color="color"
        variant="flat"
        size="large"
        prepend-icon="mdi-star-four-points-outline"
      >
        {{ budget.remaining }} / {{ budget.earned }} SP left
      </v-chip>
    </template>
    <v-card
      min-width="280"
      title="Skill Points"
    >
      <v-list density="compact">
        <v-list-subheader>Earned</v-list-subheader>
        <v-list-item
          v-for="l in budget.earnedLines"
          :key="l.label"
          :title="l.label"
        >
          <template #append>+{{ l.value }}</template>
        </v-list-item>
        <v-list-subheader>Spent</v-list-subheader>
        <v-list-item
          v-if="!budget.spentLines.length"
          title="Nothing yet"
        />
        <v-list-item
          v-for="l in budget.spentLines"
          :key="l.label"
          :title="l.label"
        >
          <template #append>−{{ l.value }}</template>
        </v-list-item>
      </v-list>
      <v-alert
        v-if="budget.remaining < 0"
        type="error"
        variant="tonal"
        density="compact"
        class="ma-2"
      >
        Over budget by {{ -budget.remaining }} SP.
      </v-alert>
    </v-card>
  </v-menu>
</template>
