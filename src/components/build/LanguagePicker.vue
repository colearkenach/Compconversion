<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { ANCESTRIES, LANGUAGES, LANGUAGE_COST } from '@/data'
  import type { Character } from '@/rules/character'
  import { boughtLanguages, fixedLanguages, freeLanguageSlots } from '@/rules/budget'
  import InfoTip from '@/components/InfoTip.vue'

  const props = defineProps<{ character: Character }>()
  const c = computed(() => props.character)
  const fixed = computed(() => fixedLanguages(c.value))
  const free = computed(() => freeLanguageSlots(c.value))
  const bought = computed(() => boughtLanguages(c.value))
  const custom = ref('')

  /** Ancestries that start with a language, e.g. Forik → Gnome. */
  function speakers(name: string): string {
    const who = ANCESTRIES.filter(a => a.languages.includes(name)).map(a => a.name)
    if (who.length === ANCESTRIES.length) return 'Everyone'
    return who.join(', ')
  }

  const known = (name: string) => fixed.value.includes(name) || c.value.languages.includes(name)
  const customLanguages = computed(() =>
    c.value.languages.filter(x => !LANGUAGES.some(y => y.name === x))
  )

  function toggle(name: string, on: boolean | null) {
    if (on && !c.value.languages.includes(name)) c.value.languages.push(name)
    else if (!on) c.value.languages = c.value.languages.filter(l => l !== name)
  }

  function addCustom() {
    const name = custom.value.trim()
    if (name) toggle(name, true)
    custom.value = ''
  }
</script>

<template>
  <div>
    <div class="d-flex flex-wrap align-center gap-2 mb-3">
      <h2 class="text-h6">Languages</h2>
      <InfoTip
        :text="[
          'Your ancestry grants some languages, plus a number of your choice. Translator grants 3 more.',
          `Each language beyond that costs ${LANGUAGE_COST} SP.`,
        ]"
      />
      <v-chip
        size="small"
        class="ml-2"
        :color="bought ? 'warning' : undefined"
      >
        {{ c.languages.length }} chosen · {{ free }} free
        <template v-if="bought">· {{ bought }} bought ({{ bought * LANGUAGE_COST }} SP)</template>
      </v-chip>
    </div>

    <div
      v-for="l in LANGUAGES"
      :key="l.name"
      class="item-row mb-2"
    >
      <div class="item-controls">
        <v-checkbox
          :model-value="known(l.name)"
          :disabled="fixed.includes(l.name)"
          :aria-label="`Know ${l.name}`"
          @update:model-value="toggle(l.name, $event)"
        />
      </div>
      <v-expansion-panels class="item-body">
        <v-expansion-panel :class="{ 'selected-card': known(l.name) }">
          <v-expansion-panel-title>
            <span class="font-weight-bold">{{ l.name }}</span>
            <v-chip
              v-if="speakers(l.name)"
              size="x-small"
              color="secondary"
              variant="flat"
              class="ml-2"
            >
              {{ speakers(l.name) }}
            </v-chip>
            <v-chip
              v-if="fixed.includes(l.name)"
              size="x-small"
              variant="outlined"
              class="ml-2"
              prepend-icon="mdi-lock-outline"
            >
              from your ancestry
            </v-chip>
          </v-expansion-panel-title>
          <v-expansion-panel-text>{{ l.description }}</v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
    </div>

    <div
      v-for="l in customLanguages"
      :key="l"
      class="item-row mb-2"
    >
      <div class="item-controls">
        <v-btn
          icon="mdi-minus"
          size="x-small"
          variant="tonal"
          :aria-label="`Remove ${l}`"
          @click="toggle(l, false)"
        />
      </div>
      <v-card class="item-body selected-card pa-3">
        <span class="font-weight-bold">{{ l }}</span>
        <v-chip
          size="x-small"
          variant="outlined"
          class="ml-2"
        >
          custom
        </v-chip>
      </v-card>
    </div>

    <div class="item-row mt-3">
      <div class="item-controls">
        <v-btn
          icon="mdi-plus"
          size="x-small"
          color="primary"
          variant="flat"
          aria-label="Add a custom language"
          :disabled="!custom.trim()"
          @click="addCustom"
        />
      </div>
      <v-text-field
        v-model="custom"
        class="item-body"
        label="Another language (custom)"
        style="max-width: 420px"
        @keydown.enter="addCustom"
      />
    </div>
  </div>
</template>
