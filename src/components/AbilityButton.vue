<script setup lang="ts">
  import { computed } from 'vue'
  import RichText from '@/components/RichText.vue'

  // A button for an ability: clicking it shows its usage (action, frequency, range…) and effect.
  const props = defineProps<{
    name: string
    usage?: string
    range?: string
    requires?: string
    cost?: string
    effect: string
    source?: string
    size?: 'x-small' | 'small' | 'default'
  }>()

  const tags = computed(() => {
    const out = (props.usage ?? '')
      .split('•')
      .map(s => s.trim())
      .filter(Boolean)
    if (props.range) out.push(`Range ${props.range}`)
    if (props.cost) out.push(props.cost)
    return out
  })
</script>

<template>
  <v-menu
    location="bottom start"
    :close-on-content-click="false"
    max-width="460"
  >
    <template #activator="{ props: p }">
      <v-btn
        v-bind="p"
        :size="size ?? 'small'"
        variant="tonal"
        color="primary"
        prepend-icon="mdi-lightning-bolt-outline"
      >
        {{ name }}
      </v-btn>
    </template>
    <v-card>
      <v-card-item>
        <v-card-title>{{ name }}</v-card-title>
        <v-card-subtitle v-if="source">{{ source }}</v-card-subtitle>
      </v-card-item>
      <v-card-text>
        <div
          v-if="tags.length || requires"
          class="d-flex flex-wrap gap-1 mb-3"
        >
          <v-chip
            v-for="t in tags"
            :key="t"
            size="small"
            color="secondary"
            variant="flat"
          >
            {{ t }}
          </v-chip>
          <v-chip
            v-if="requires"
            size="small"
            variant="outlined"
          >
            Requires: {{ requires }}
          </v-chip>
        </div>
        <RichText :text="effect" />
      </v-card-text>
    </v-card>
  </v-menu>
</template>
