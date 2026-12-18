<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { ANCESTRY_BY_ID, BACKGROUND_BY_ID, MAX_LEVEL } from '@/data'
  import BudgetBar from '@/components/build/BudgetBar.vue'
  import RumorEditor from '@/components/build/RumorEditor.vue'
  import BackgroundPicker from '@/components/build/BackgroundPicker.vue'
  import AncestryPicker from '@/components/build/AncestryPicker.vue'
  import SkillEditor from '@/components/build/SkillEditor.vue'
  import LanguagePicker from '@/components/build/LanguagePicker.vue'
  import GearEditor from '@/components/build/GearEditor.vue'
  import WealthPanel from '@/components/build/WealthPanel.vue'
  import StatsPanel from '@/components/StatsPanel.vue'
  import { knownLanguages, skillPointBudget } from '@/rules/budget'
  import { useCharacterStore } from '@/stores/characters'

  const props = defineProps<{ id: string }>()
  const store = useCharacterStore()
  const route = useRoute()
  const router = useRouter()
  const c = computed(() => store.byId(props.id))

  const steps = [
    { key: 'basics', title: 'Name & Rumors' },
    { key: 'background', title: 'Background' },
    { key: 'ancestry', title: 'Ancestry' },
    { key: 'skills', title: 'Skills' },
    { key: 'languages', title: 'Languages' },
    { key: 'gear', title: 'Wealth & Gear' },
    { key: 'review', title: 'Review' },
  ]
  const step = ref(
    Math.max(
      0,
      steps.findIndex(s => s.key === route.query.step)
    )
  )
  watch(step, v => router.replace({ query: { step: steps[v].key } }))

  // Bump the "updated" time on any edit (ignoring the timestamp itself).
  watch(
    () => {
      if (!c.value) return ''
      const { updated: _updated, ...rest } = c.value
      return JSON.stringify(rest)
    },
    () => c.value && store.touch(c.value)
  )

  const issues = computed(() => {
    const ch = c.value
    if (!ch) return []
    const out: string[] = []
    if (!ch.name.trim()) out.push('Give your character a name.')
    if (ch.rumors.some(r => !r.text.trim())) out.push('Write or roll all three rumors.')
    if (!ch.backgrounds.length) out.push('Choose a background.')
    if (!ch.ancestries.length) out.push('Choose an ancestry.')
    for (const id of ch.ancestries)
      for (const choice of ANCESTRY_BY_ID[id]?.choices ?? [])
        if (!ch.ancestryChoices[`${id}.${choice.id}`])
          out.push(`${ANCESTRY_BY_ID[id].name}: choose ${choice.label.toLowerCase()}.`)
    const b = skillPointBudget(ch)
    if (b.remaining < 0) out.push(`You are ${-b.remaining} Skill Points over budget.`)
    return out
  })
</script>

<template>
  <v-container
    v-if="c"
    style="max-width: 1300px"
  >
    <div class="d-flex flex-wrap align-center gap-2 mb-4">
      <v-btn
        icon="mdi-arrow-left"
        variant="text"
        :to="{ name: 'sheet', params: { id } }"
        aria-label="Back to sheet"
      />
      <h1 class="text-h5 mr-auto">
        {{ c.name || 'New character' }}
        <span class="text-medium-emphasis text-body-1">· builder</span>
      </h1>
      <BudgetBar :character="c" />
    </div>

    <v-slide-group
      v-model="step"
      mandatory
      show-arrows
      class="mb-4"
    >
      <v-slide-group-item
        v-for="(s, i) in steps"
        :key="s.key"
        v-slot="{ isSelected, toggle }"
        :value="i"
      >
        <v-chip
          :color="isSelected ? 'primary' : undefined"
          :variant="isSelected ? 'flat' : 'outlined'"
          class="mr-2"
          @click="toggle"
        >
          {{ i + 1 }}. {{ s.title }}
        </v-chip>
      </v-slide-group-item>
    </v-slide-group>

    <v-window
      v-model="step"
      :touch="false"
    >
      <v-window-item :value="0">
        <v-row>
          <v-col
            cols="12"
            md="5"
          >
            <v-card title="Who are you?">
              <v-card-text class="d-flex flex-column gap-2">
                <v-text-field
                  v-model="c.name"
                  label="Character name"
                />
                <v-text-field
                  v-model="c.pronouns"
                  label="Pronouns"
                />
                <v-text-field
                  v-model="c.player"
                  label="Player"
                />
                <v-select
                  v-model="c.level"
                  :items="Array.from({ length: MAX_LEVEL }, (_, i) => i + 1)"
                  label="Level"
                />
                <v-textarea
                  v-model="c.appearance"
                  label="Appearance & personality"
                  rows="3"
                  auto-grow
                />
              </v-card-text>
            </v-card>
          </v-col>
          <v-col
            cols="12"
            md="7"
          >
            <v-card title="Rumors">
              <v-card-text><RumorEditor :character="c" /></v-card-text>
            </v-card>
          </v-col>
        </v-row>
      </v-window-item>
      <v-window-item :value="1"><BackgroundPicker :character="c" /></v-window-item>
      <v-window-item :value="2"><AncestryPicker :character="c" /></v-window-item>
      <v-window-item :value="3">
        <SkillEditor
          :character="c"
          show-quick-start
        />
      </v-window-item>
      <v-window-item :value="4"><LanguagePicker :character="c" /></v-window-item>
      <v-window-item :value="5">
        <WealthPanel
          :character="c"
          class="mb-4"
        />
        <GearEditor :character="c" />
      </v-window-item>
      <v-window-item :value="6">
        <StatsPanel
          :character="c"
          class="mb-4"
        />
        <v-row>
          <v-col
            cols="12"
            md="6"
          >
            <v-card title="Summary">
              <v-card-text>
                <div>
                  <strong>Ancestry:</strong>
                  {{ c.ancestries.map(a => ANCESTRY_BY_ID[a]?.name).join(' / ') || '—' }}
                </div>
                <div>
                  <strong>Backgrounds:</strong>
                  {{ c.backgrounds.map(b => BACKGROUND_BY_ID[b]?.name).join(', ') || '—' }}
                </div>
                <div>
                  <strong>Languages:</strong>
                  {{ knownLanguages(c).join(', ') || '—' }}
                </div>
                <div>
                  <strong>Silver:</strong>
                  {{ c.coins.silver.toLocaleString() }}
                </div>
              </v-card-text>
            </v-card>
          </v-col>
          <v-col
            cols="12"
            md="6"
          >
            <v-card title="Checklist">
              <v-card-text>
                <v-alert
                  v-if="!issues.length"
                  type="success"
                  variant="tonal"
                >
                  Ready to play.
                </v-alert>
                <v-list
                  v-else
                  density="compact"
                >
                  <v-list-item
                    v-for="i in issues"
                    :key="i"
                    :title="i"
                    prepend-icon="mdi-alert-circle-outline"
                    base-color="warning"
                  />
                </v-list>
              </v-card-text>
              <v-card-actions>
                <v-btn
                  color="primary"
                  variant="flat"
                  :to="{ name: 'sheet', params: { id } }"
                >
                  Open character sheet
                </v-btn>
              </v-card-actions>
            </v-card>
          </v-col>
        </v-row>
      </v-window-item>
    </v-window>

    <div class="d-flex mt-6">
      <v-btn
        :disabled="step === 0"
        prepend-icon="mdi-chevron-left"
        @click="step--"
      >
        Back
      </v-btn>
      <v-spacer />
      <v-btn
        v-if="step < steps.length - 1"
        color="primary"
        append-icon="mdi-chevron-right"
        @click="step++"
      >
        {{ steps[step + 1].title }}
      </v-btn>
    </div>
  </v-container>
  <v-container v-else>
    <v-alert
      type="error"
      variant="tonal"
    >
      Character not found.
    </v-alert>
    <v-btn
      class="mt-4"
      to="/characters"
    >
      Back to characters
    </v-btn>
  </v-container>
</template>
