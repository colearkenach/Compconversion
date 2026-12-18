<script setup lang="ts">
  import { computed } from 'vue'
  import { LANGUAGES, LANGUAGE_COST } from '@/data'
  import type { Character } from '@/rules/character'
  import { boughtLanguages, fixedLanguages, freeLanguageSlots } from '@/rules/budget'

  const props = defineProps<{ character: Character }>()
  const c = computed(() => props.character)
  const fixed = computed(() => fixedLanguages(c.value))
  const free = computed(() => freeLanguageSlots(c.value))
  const bought = computed(() => boughtLanguages(c.value))
  const options = computed(() => LANGUAGES.filter(l => !fixed.value.includes(l.name)))

  function addCustom(e: KeyboardEvent) {
    const t = e.target as HTMLInputElement
    if (!t.value.trim()) return
    toggle(t.value.trim())
    t.value = ''
  }

  function toggle(name: string) {
    const i = c.value.languages.indexOf(name)
    if (i >= 0) c.value.languages.splice(i, 1)
    else c.value.languages.push(name)
  }
</script>

<template>
  <div>
    <p class="text-body-2 text-medium-emphasis mb-3">
      Your ancestry grants some languages, plus a number of your choice. Translator grants 3 more.
      Each language beyond that costs {{ LANGUAGE_COST }} SP.
    </p>
    <div class="d-flex flex-wrap gap-2 mb-3">
      <v-chip
        v-for="l in fixed"
        :key="l"
        color="secondary"
        prepend-icon="mdi-lock-outline"
      >
        {{ l }}
      </v-chip>
      <span
        v-if="!fixed.length"
        class="text-medium-emphasis"
      >
        Choose an ancestry first.
      </span>
    </div>
    <v-alert
      variant="tonal"
      density="compact"
      class="mb-4"
      :type="bought ? 'warning' : 'info'"
    >
      {{ c.languages.length }} chosen · {{ free }} free choice{{ free === 1 ? '' : 's' }}
      <span v-if="bought">· {{ bought }} bought for {{ bought * LANGUAGE_COST }} SP</span>
    </v-alert>
    <v-row dense>
      <v-col
        v-for="l in options"
        :key="l.name"
        cols="12"
        md="6"
      >
        <v-card
          :variant="c.languages.includes(l.name) ? 'flat' : 'outlined'"
          :color="c.languages.includes(l.name) ? 'surface-variant' : undefined"
          height="100%"
          @click="toggle(l.name)"
        >
          <v-card-item :title="l.name">
            <template #append>
              <v-icon
                :icon="
                  c.languages.includes(l.name)
                    ? 'mdi-checkbox-marked'
                    : 'mdi-checkbox-blank-outline'
                "
                :color="c.languages.includes(l.name) ? 'primary' : undefined"
              />
            </template>
          </v-card-item>
          <v-card-text class="pt-0 text-body-2">{{ l.description }}</v-card-text>
        </v-card>
      </v-col>
    </v-row>
    <v-text-field
      class="mt-4"
      label="Add another language (custom)"
      append-inner-icon="mdi-plus"
      style="max-width: 360px"
      @keydown.enter="addCustom"
    />
    <div class="d-flex flex-wrap gap-2 mt-2">
      <v-chip
        v-for="l in c.languages.filter(x => !LANGUAGES.some(y => y.name === x))"
        :key="l"
        closable
        @click:close="toggle(l)"
      >
        {{ l }}
      </v-chip>
    </div>
  </div>
</template>
