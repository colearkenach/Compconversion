<script setup lang="ts">
  import { computed } from 'vue'
  import { ANCESTRIES, ANCESTRY_BY_ID, ANCESTRY_RULES } from '@/data'
  import type { Ancestry } from '@/data/types'
  import { CORE_ATTRIBUTES, type Character, type CoreAttribute } from '@/rules/character'
  import { randomAncestry } from '@/rules/random'
  import { coreFor, feet } from '@/rules/stats'
  import AbilityButton from '@/components/AbilityButton.vue'
  import InfoTip from '@/components/InfoTip.vue'

  const props = defineProps<{ character: Character }>()
  const c = computed(() => props.character)
  const chosen = computed(() => c.value.ancestries.map(id => ANCESTRY_BY_ID[id]).filter(Boolean))
  const has = (id: string) => c.value.ancestries.includes(id)

  function clearChoices(id: string) {
    for (const k of Object.keys(c.value.ancestryChoices))
      if (k.startsWith(`${id}.`)) delete c.value.ancestryChoices[k]
    for (const [attr, from] of Object.entries(c.value.coreFrom))
      if (from === id) delete c.value.coreFrom[attr as CoreAttribute]
  }

  function toggle(id: string, on: boolean | null) {
    if (on && !has(id)) {
      c.value.ancestries.push(id)
      if (!c.value.coreAncestry) c.value.coreAncestry = id
    } else if (!on) {
      c.value.ancestries = c.value.ancestries.filter(a => a !== id)
      clearChoices(id)
      if (c.value.coreAncestry === id) c.value.coreAncestry = c.value.ancestries[0] ?? null
    }
  }

  /** Roll on the ancestry table. Replaces a single ancestry; adds one to a Unique Ancestry. */
  function rollRandom() {
    const id = randomAncestry(c.value)
    if (!id) return
    if (c.value.ancestries.length === 1) toggle(c.value.ancestries[0], false)
    toggle(id, true)
  }

  const resolve = (a: Ancestry) =>
    a.resolve.dice ? `${a.resolve.flat} + ${a.resolve.dice}` : `${a.resolve.flat}`
  const speedText = (a: Ancestry) => (a.speed == null ? 'Varies' : feet(a.speed))

  const attrValue = (a: Ancestry, key: CoreAttribute) =>
    key === 'resolve'
      ? resolve(a)
      : key === 'speed'
        ? speedText(a)
        : key === 'health'
          ? a.healthDice
          : key === 'size'
            ? a.size
            : `+${a.startingSilver}s`

  const coreItems = (key: CoreAttribute) =>
    chosen.value.map(a => ({ value: a.id, title: `${a.name}: ${attrValue(a, key)}` }))
</script>

<template>
  <div>
    <div class="d-flex flex-wrap align-center gap-2 mb-3">
      <h2 class="text-h6">Ancestry</h2>
      <InfoTip :text="ANCESTRY_RULES.text" />
      <v-chip
        size="small"
        class="ml-2"
      >
        {{ chosen.length }} chosen · extras {{ ANCESTRY_RULES.extraAncestryCost }} SP each (Unique
        Ancestry)
      </v-chip>
      <v-spacer />
      <v-btn
        variant="tonal"
        prepend-icon="mdi-dice-d12-outline"
        @click="rollRandom"
      >
        Random
      </v-btn>
    </div>

    <v-card
      v-if="chosen.length > 1"
      class="mb-4"
    >
      <v-card-item>
        <v-card-title>Core attributes</v-card-title>
        <v-card-subtitle>
          Unique Ancestry: where attributes overlap, take each from the ancestry you prefer.
        </v-card-subtitle>
      </v-card-item>
      <v-card-text>
        <v-row dense>
          <v-col
            v-for="attr in CORE_ATTRIBUTES"
            :key="attr.key"
            cols="12"
            sm="6"
            lg="4"
          >
            <v-select
              :model-value="coreFor(c, attr.key)?.id"
              :items="coreItems(attr.key)"
              :label="attr.label"
              @update:model-value="c.coreFrom[attr.key] = $event"
            />
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <div
      v-for="a in ANCESTRIES"
      :key="a.id"
      class="item-row mb-3"
    >
      <div class="item-controls">
        <v-checkbox
          :model-value="has(a.id)"
          :aria-label="`Choose ${a.name}`"
          @update:model-value="toggle(a.id, $event)"
        />
      </div>
      <v-card
        class="item-body"
        :class="{ 'selected-card': has(a.id) }"
      >
        <v-card-item>
          <v-card-title>{{ a.name }}</v-card-title>
          <v-card-subtitle>{{ a.tagline }}</v-card-subtitle>
        </v-card-item>
        <v-card-text class="pb-2">
          <div class="d-flex flex-wrap align-center gap-2">
            <v-chip
              size="small"
              prepend-icon="mdi-heart-outline"
            >
              Resolve {{ resolve(a) }}
            </v-chip>
            <v-chip
              size="small"
              prepend-icon="mdi-run"
            >
              Speed {{ speedText(a) }}
            </v-chip>
            <v-chip
              size="small"
              prepend-icon="mdi-plus-box-outline"
            >
              Health {{ a.healthDice }}
            </v-chip>
            <v-chip size="small">{{ a.size }}</v-chip>
            <AbilityButton
              :name="a.ability.name"
              :usage="a.ability.usage"
              :effect="a.ability.effect"
              :source="`${a.name} ancestry ability`"
            />
          </div>

          <div
            v-if="has(a.id) && a.choices?.length"
            class="mt-3"
          >
            <div
              v-for="ch in a.choices"
              :key="ch.id"
              class="mb-2"
            >
              <v-select
                v-model="c.ancestryChoices[`${a.id}.${ch.id}`]"
                :items="ch.options"
                item-title="name"
                item-value="id"
                :label="ch.label"
                style="max-width: 520px"
              >
                <template #item="{ props: p, item }">
                  <v-list-item
                    v-bind="p"
                    :subtitle="item.raw.text"
                    lines="two"
                  />
                </template>
              </v-select>
              <v-text-field
                v-if="
                  a.id === 'off_world' &&
                  ch.id === 'form' &&
                  c.ancestryChoices['off_world.form'] === 'custom'
                "
                v-model="c.ancestryChoices['off_world.speed']"
                type="number"
                label="Custom speed in spaces (5 ft each, max 6)"
                class="mt-2"
                style="max-width: 260px"
              />
            </div>
          </div>
        </v-card-text>
        <v-expansion-panels flat>
          <v-expansion-panel>
            <v-expansion-panel-title class="text-body-2">Read more</v-expansion-panel-title>
            <v-expansion-panel-text>
              <p class="mb-2 font-italic">{{ a.summary }}</p>
              <div class="font-weight-bold">Traits</div>
              <ul class="pl-4 mb-2">
                <li
                  v-for="t in a.traits"
                  :key="t"
                >
                  {{ t }}
                </li>
              </ul>
              <p class="mb-1">
                <strong>Languages:</strong>
                {{ a.languages.join(', ') }}
                <span v-if="a.languageChoices">+ {{ a.languageChoices }} of your choice</span>
              </p>
              <p class="mb-1">
                <strong>Starting silver:</strong>
                +{{ a.startingSilver }}s
              </p>
              <p class="mb-1">
                <strong>Names:</strong>
                {{ a.names }}
              </p>
              <v-alert
                v-if="a.note"
                type="warning"
                variant="tonal"
                density="compact"
                class="mt-2"
              >
                {{ a.note }}
              </v-alert>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>
      </v-card>
    </div>
  </div>
</template>
