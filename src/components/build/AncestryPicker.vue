<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { ANCESTRIES, ANCESTRY_BY_ID, ANCESTRY_RULES } from '@/data'
  import type { Ancestry } from '@/data/types'
  import type { Character } from '@/rules/character'
  import RichText from '@/components/RichText.vue'

  const props = defineProps<{ character: Character }>()
  const c = computed(() => props.character)
  const open = ref<Ancestry | null>(null)

  const chosen = computed(() => c.value.ancestries.map(id => ANCESTRY_BY_ID[id]).filter(Boolean))

  function toggle(id: string) {
    const i = c.value.ancestries.indexOf(id)
    if (i >= 0) {
      c.value.ancestries.splice(i, 1)
      for (const k of Object.keys(c.value.ancestryChoices))
        if (k.startsWith(`${id}.`)) delete c.value.ancestryChoices[k]
      if (c.value.coreAncestry === id) c.value.coreAncestry = c.value.ancestries[0] ?? null
    } else {
      c.value.ancestries.push(id)
      if (!c.value.coreAncestry) c.value.coreAncestry = id
    }
  }

  const stamina = (a: Ancestry) =>
    a.stamina.dice ? `${a.stamina.flat} + ${a.stamina.dice}` : `${a.stamina.flat}`
</script>

<template>
  <div>
    <p
      v-for="t in ANCESTRY_RULES.text.slice(0, 2)"
      :key="t"
      class="text-body-2 text-medium-emphasis mb-2"
    >
      {{ t }}
    </p>

    <v-card
      v-if="chosen.length"
      class="mb-4"
      variant="tonal"
    >
      <v-card-text>
        <div
          v-if="chosen.length > 1"
          class="mb-4"
        >
          <v-select
            v-model="c.coreAncestry"
            :items="chosen"
            item-title="name"
            item-value="id"
            label="Core attributes from (Stamina, Speed, Health dice, starting silver)"
            style="max-width: 520px"
          />
        </div>
        <div
          v-for="a in chosen"
          :key="a.id"
        >
          <template v-if="a.choices?.length">
            <div class="text-subtitle-2 mb-1">{{ a.name }} choices</div>
            <div
              v-for="ch in a.choices"
              :key="ch.id"
              class="mb-3"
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
                label="Custom speed (max 6)"
                class="mt-2"
                style="max-width: 200px"
              />
            </div>
          </template>
        </div>
        <div
          v-if="!chosen.some(a => a.choices?.length) && chosen.length === 1"
          class="text-body-2"
        >
          {{ chosen[0].name }} has no creation choices.
        </div>
      </v-card-text>
    </v-card>

    <v-row dense>
      <v-col
        v-for="a in ANCESTRIES"
        :key="a.id"
        cols="12"
        md="6"
        xl="4"
      >
        <v-card
          :variant="c.ancestries.includes(a.id) ? 'flat' : 'outlined'"
          :color="c.ancestries.includes(a.id) ? 'surface-variant' : undefined"
          height="100%"
        >
          <v-card-item
            :title="a.name"
            :subtitle="a.tagline"
          >
            <template #append>
              <v-btn
                :icon="c.ancestries.includes(a.id) ? 'mdi-check' : 'mdi-plus'"
                :color="c.ancestries.includes(a.id) ? 'success' : 'primary'"
                :variant="c.ancestries.includes(a.id) ? 'flat' : 'tonal'"
                size="small"
                :aria-label="c.ancestries.includes(a.id) ? `Remove ${a.name}` : `Choose ${a.name}`"
                @click="toggle(a.id)"
              />
            </template>
          </v-card-item>
          <v-card-text class="pt-0">
            <div class="d-flex flex-wrap gap-2 mb-2">
              <v-chip
                size="small"
                prepend-icon="mdi-heart-outline"
              >
                {{ stamina(a) }}
              </v-chip>
              <v-chip
                size="small"
                prepend-icon="mdi-run"
              >
                {{ a.speed ?? 'varies' }}
              </v-chip>
              <v-chip
                size="small"
                prepend-icon="mdi-plus-box-outline"
              >
                Health {{ a.healthDice }}
              </v-chip>
              <v-chip size="small">{{ a.size }}</v-chip>
            </div>
            <div class="text-body-2 mb-2">{{ a.summary }}</div>
            <v-btn
              size="small"
              variant="text"
              class="px-0"
              @click="open = a"
            >
              Traits &amp; ability
            </v-btn>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-dialog
      :model-value="!!open"
      max-width="680"
      scrollable
      @update:model-value="open = null"
    >
      <v-card
        v-if="open"
        :title="open.name"
        :subtitle="open.tagline"
      >
        <v-card-text>
          <p class="mb-3">{{ open.summary }}</p>
          <div class="text-subtitle-2">Languages</div>
          <p class="mb-3">
            {{ open.languages.join(', ') }}
            <span v-if="open.languageChoices">+ {{ open.languageChoices }} of your choice</span>
          </p>
          <div class="text-subtitle-2">Starting silver</div>
          <p class="mb-3">+{{ open.startingSilver }}s</p>
          <div class="text-subtitle-2">Traits</div>
          <ul class="pl-4 mb-3">
            <li
              v-for="t in open.traits"
              :key="t"
            >
              {{ t }}
            </li>
          </ul>
          <div class="text-subtitle-1 text-primary">{{ open.ability.name }}</div>
          <div class="text-caption text-medium-emphasis">{{ open.ability.usage }}</div>
          <RichText :text="open.ability.effect" />
          <div class="text-subtitle-2 mt-3">Names</div>
          <p>{{ open.names }}</p>
          <v-alert
            v-if="open.note"
            type="warning"
            variant="tonal"
            density="compact"
            class="mt-3"
          >
            {{ open.note }}
          </v-alert>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="open = null">Close</v-btn>
          <v-btn
            color="primary"
            variant="flat"
            @click="toggle(open.id)"
          >
            {{ c.ancestries.includes(open.id) ? 'Remove' : 'Choose' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>
