<script setup lang="ts">
  // A small info icon that shows rules text in a tooltip instead of on the page.
  defineProps<{ text: string | string[]; label?: string }>()
</script>

<template>
  <v-tooltip location="bottom">
    <template #activator="{ props: p }">
      <v-icon
        v-bind="p"
        icon="mdi-information-outline"
        size="small"
        color="secondary"
        class="ml-1 cursor-pointer"
        :aria-label="label ?? 'More information'"
        tabindex="0"
      />
    </template>
    <div v-if="Array.isArray(text)">
      <p
        v-for="t in text"
        :key="t"
        class="mb-1"
      >
        {{ t }}
      </p>
    </div>
    <span v-else>{{ text }}</span>
  </v-tooltip>
</template>
