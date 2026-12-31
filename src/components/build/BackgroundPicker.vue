<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { BACKGROUNDS, BACKGROUND_RULES } from '@/data'
  import { uid, type Character } from '@/rules/character'
  import { randomBackground } from '@/rules/random'
  import InfoTip from '@/components/InfoTip.vue'

  const props = defineProps<{ character: Character }>()
  const c = computed(() => props.character)
  const q = ref('')
  const onlyChosen = ref(false)

  const count = (id: string) => c.value.backgrounds.filter(b => b === id).length
  const matches = (name: string, text: string) =>
    !q.value || `${name} ${text}`.toLowerCase().includes(q.value.trim().toLowerCase())

  const list = computed(() =>
    BACKGROUNDS.filter(b => matches(b.name, b.text) && (!onlyChosen.value || count(b.id)))
  )
  const customs = computed(() =>
    c.value.customBackgrounds.filter(
      b => matches(b.name, b.text) && (!onlyChosen.value || count(`custom:${b.id}`))
    )
  )

  function toggle(id: string, on: boolean | null) {
    if (on) c.value.backgrounds.push(id)
    else c.value.backgrounds = c.value.backgrounds.filter(b => b !== id)
  }

  function addOne(id: string) {
    c.value.backgrounds.push(id)
  }

  function removeOne(id: string) {
    const i = c.value.backgrounds.lastIndexOf(id)
    if (i >= 0) c.value.backgrounds.splice(i, 1)
  }

  function rollRandom() {
    const id = randomBackground(c.value)
    if (id) {
      c.value.backgrounds.push(id)
      q.value = ''
    }
  }

  function addCustom() {
    const b = { id: uid(), name: q.value.trim() || 'Custom background', text: '' }
    c.value.customBackgrounds.push(b)
    c.value.backgrounds.push(`custom:${b.id}`)
    q.value = ''
  }

  function deleteCustom(id: string) {
    c.value.customBackgrounds = c.value.customBackgrounds.filter(b => b.id !== id)
    c.value.backgrounds = c.value.backgrounds.filter(b => b !== `custom:${id}`)
  }
</script>

<template>
  <div>
    <div class="d-flex flex-wrap align-center gap-2 mb-3">
      <h2 class="text-h6">Backgrounds</h2>
      <InfoTip :text="BACKGROUND_RULES.text" />
      <v-chip
        size="small"
        class="ml-2"
      >
        {{ c.backgrounds.length }} chosen · first free, then
        {{ BACKGROUND_RULES.extraBackgroundCost }} SP each
      </v-chip>
      <v-spacer />
      <v-btn
        variant="tonal"
        prepend-icon="mdi-dice-d12-outline"
        @click="rollRandom"
      >
        Random
      </v-btn>
      <v-btn
        variant="tonal"
        prepend-icon="mdi-pencil-plus-outline"
        @click="addCustom"
      >
        Custom
      </v-btn>
    </div>
    <div class="d-flex flex-wrap gap-2 mb-3">
      <v-text-field
        v-model="q"
        label="Search backgrounds"
        prepend-inner-icon="mdi-magnify"
        clearable
        style="max-width: 420px"
      />
      <v-checkbox
        v-model="onlyChosen"
        label="Show chosen only"
      />
    </div>

    <div
      v-for="b in list"
      :key="b.id"
      class="item-row mb-2"
    >
      <div class="item-controls">
        <v-checkbox
          :model-value="count(b.id) > 0"
          :aria-label="`Choose ${b.name}`"
          @update:model-value="toggle(b.id, $event)"
        />
        <template v-if="b.repeatable && count(b.id)">
          <v-btn
            v-if="count(b.id) < 2"
            icon="mdi-plus"
            size="x-small"
            variant="tonal"
            :aria-label="`Take ${b.name} a second time`"
            @click="addOne(b.id)"
          />
          <v-btn
            v-else
            icon="mdi-minus"
            size="x-small"
            variant="tonal"
            :aria-label="`Take ${b.name} once`"
            @click="removeOne(b.id)"
          />
        </template>
      </div>
      <v-expansion-panels class="item-body">
        <v-expansion-panel :class="{ 'selected-card': count(b.id) }">
          <v-expansion-panel-title>
            <span class="font-weight-bold">{{ b.name }}</span>
            <v-chip
              v-if="count(b.id) > 1"
              size="x-small"
              color="primary"
              variant="flat"
              class="ml-2"
            >
              ×{{ count(b.id) }}
            </v-chip>
            <v-chip
              v-if="b.repeatable"
              size="x-small"
              variant="outlined"
              class="ml-2"
            >
              can take twice
            </v-chip>
          </v-expansion-panel-title>
          <v-expansion-panel-text>{{ b.text }}</v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
    </div>

    <div
      v-for="b in customs"
      :key="b.id"
      class="item-row mb-2"
    >
      <div class="item-controls">
        <v-checkbox
          :model-value="count(`custom:${b.id}`) > 0"
          :aria-label="`Choose ${b.name}`"
          @update:model-value="toggle(`custom:${b.id}`, $event)"
        />
        <v-btn
          icon="mdi-delete-outline"
          size="x-small"
          variant="tonal"
          :aria-label="`Delete ${b.name}`"
          @click="deleteCustom(b.id)"
        />
      </div>
      <v-expansion-panels class="item-body">
        <v-expansion-panel :class="{ 'selected-card': count(`custom:${b.id}`) }">
          <v-expansion-panel-title>
            <span class="font-weight-bold">{{ b.name || 'Custom background' }}</span>
            <v-chip
              size="x-small"
              variant="outlined"
              class="ml-2"
            >
              custom
            </v-chip>
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <v-text-field
              v-model="b.name"
              label="Name"
              class="mb-2"
            />
            <v-textarea
              v-model="b.text"
              label="What it grants (agree it with your GM)"
              rows="2"
              auto-grow
            />
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
    </div>

    <v-card
      v-if="!list.length && !customs.length"
      class="pa-4 text-center"
    >
      <div class="mb-2">No background matches “{{ q }}”.</div>
      <v-btn
        color="primary"
        prepend-icon="mdi-pencil-plus-outline"
        @click="addCustom"
      >
        Create CUSTOM background “{{ q }}”
      </v-btn>
    </v-card>
  </div>
</template>
