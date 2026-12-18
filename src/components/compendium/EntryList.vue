<script setup lang="ts" generic="T extends { id?: string; name: string }">
  import { computed, ref } from 'vue'

  // Searchable expansion list used by most compendium sections.
  const props = defineProps<{
    items: T[]
    searchText: (item: T) => string
    subtitle?: (item: T) => string
    filters?: { label: string; options: string[]; get: (item: T) => string }[]
    placeholder?: string
  }>()

  const q = ref('')
  const picked = ref<Record<string, string | null>>({})
  const shown = computed(() => {
    const term = q.value.trim().toLowerCase()
    return props.items.filter(it => {
      if (term && !`${it.name} ${props.searchText(it)}`.toLowerCase().includes(term)) return false
      for (const f of props.filters ?? []) {
        const v = picked.value[f.label]
        if (v && f.get(it) !== v) return false
      }
      return true
    })
  })
</script>

<template>
  <div>
    <div class="d-flex flex-wrap gap-2 mb-3">
      <v-text-field
        v-model="q"
        :label="placeholder ?? 'Search'"
        prepend-inner-icon="mdi-magnify"
        clearable
        style="max-width: 360px"
      />
      <v-select
        v-for="f in filters ?? []"
        :key="f.label"
        v-model="picked[f.label]"
        :items="f.options"
        :label="f.label"
        clearable
        style="max-width: 220px"
      />
      <div class="align-self-center text-caption text-medium-emphasis">
        {{ shown.length }} of {{ items.length }}
      </div>
    </div>
    <v-expansion-panels variant="accordion">
      <v-expansion-panel
        v-for="(it, i) in shown"
        :key="it.id ?? i"
      >
        <v-expansion-panel-title>
          <div>
            <div>{{ it.name }}</div>
            <div
              v-if="subtitle"
              class="text-caption text-medium-emphasis"
            >
              {{ subtitle(it) }}
            </div>
          </div>
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <slot :item="it" />
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>
  </div>
</template>
