<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useDisplay } from 'vuetify'
  import { ANCESTRY_BY_ID, MAX_LEVEL } from '@/data'
  import BudgetBar from '@/components/build/BudgetBar.vue'
  import RumorEditor from '@/components/build/RumorEditor.vue'
  import BackgroundPicker from '@/components/build/BackgroundPicker.vue'
  import AncestryPicker from '@/components/build/AncestryPicker.vue'
  import SkillEditor from '@/components/build/SkillEditor.vue'
  import LanguagePicker from '@/components/build/LanguagePicker.vue'
  import GearEditor from '@/components/build/GearEditor.vue'
  import WealthPanel from '@/components/build/WealthPanel.vue'
  import PortraitPicker from '@/components/PortraitPicker.vue'
  import StatsPanel from '@/components/StatsPanel.vue'
  import { backgroundName, knownLanguages, skillPointBudget } from '@/rules/budget'
  import { useCharacterStore } from '@/stores/characters'
  import { useBudgetLog } from '@/composables/budgetLog'

  const props = defineProps<{ id: string }>()
  const store = useCharacterStore()
  const route = useRoute()
  const router = useRouter()
  const { smAndUp } = useDisplay()
  const c = computed(() => store.byId(props.id))
  useBudgetLog(c)

  const steps = [
    { key: 'name', title: 'Name' },
    { key: 'rumors', title: 'Rumors' },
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
  watch(step, v => {
    router.replace({ query: { step: steps[v].key } })
    window.scrollTo({ top: 0 })
  })

  // Bump the "updated" time on any edit (ignoring the timestamp itself).
  watch(
    () => {
      if (!c.value) return ''
      const { updated: _updated, ...rest } = c.value
      return JSON.stringify(rest)
    },
    () => c.value && store.touch(c.value)
  )

  function exit() {
    router.push(c.value ? { name: 'sheet', params: { id: props.id } } : '/characters')
  }

  const issues = computed(() => {
    const ch = c.value
    if (!ch) return []
    const out: string[] = []
    if (!ch.name.trim()) out.push('Give your character a name.')
    if (ch.rumors.some(r => !r.text.trim())) out.push('Write or roll every rumor.')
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
  <div v-if="c">
    <v-container style="max-width: 1100px">
      <div class="d-flex flex-wrap align-center gap-2 mb-4">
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
          <v-card>
            <v-card-text>
              <v-row>
                <v-col
                  cols="12"
                  md="4"
                  class="d-flex justify-center"
                >
                  <PortraitPicker v-model="c.portrait" />
                </v-col>
                <v-col
                  cols="12"
                  md="8"
                  class="d-flex flex-column gap-2"
                >
                  <v-text-field
                    v-model="c.name"
                    label="Character name"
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
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-window-item>
        <v-window-item :value="1"><RumorEditor :character="c" /></v-window-item>
        <v-window-item :value="2"><BackgroundPicker :character="c" /></v-window-item>
        <v-window-item :value="3"><AncestryPicker :character="c" /></v-window-item>
        <v-window-item :value="4">
          <SkillEditor
            :character="c"
            building
          />
        </v-window-item>
        <v-window-item :value="5"><LanguagePicker :character="c" /></v-window-item>
        <v-window-item :value="6">
          <WealthPanel
            :character="c"
            class="mb-4"
          />
          <GearEditor :character="c" />
        </v-window-item>
        <v-window-item :value="7">
          <StatsPanel
            :character="c"
            class="mb-4"
          />
          <v-row>
            <v-col
              cols="12"
              md="6"
            >
              <v-card>
                <v-card-title>Summary</v-card-title>
                <v-card-text>
                  <div>
                    <strong>Ancestry:</strong>
                    {{ c.ancestries.map(a => ANCESTRY_BY_ID[a]?.name).join(' / ') || '—' }}
                  </div>
                  <div>
                    <strong>Backgrounds:</strong>
                    {{ c.backgrounds.map(b => backgroundName(c!, b)).join(', ') || '—' }}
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
              <v-card>
                <v-card-title>Checklist</v-card-title>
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
              </v-card>
            </v-col>
          </v-row>
        </v-window-item>
      </v-window>
    </v-container>

    <div class="sticky-footer no-print">
      <v-container
        style="max-width: 1100px"
        class="py-2"
      >
        <div class="d-flex align-center">
          <div style="flex: 1">
            <v-btn
              variant="text"
              prepend-icon="mdi-close"
              @click="exit"
            >
              Exit
            </v-btn>
          </div>
          <div
            style="flex: 1"
            class="d-flex justify-center"
          >
            <v-btn
              variant="tonal"
              :disabled="step === 0"
              prepend-icon="mdi-chevron-left"
              @click="step--"
            >
              Back
            </v-btn>
          </div>
          <div
            style="flex: 1"
            class="d-flex justify-end"
          >
            <v-btn
              v-if="step < steps.length - 1"
              color="primary"
              variant="flat"
              append-icon="mdi-chevron-right"
              @click="step++"
            >
              {{ smAndUp ? `Continue: ${steps[step + 1].title}` : 'Continue' }}
            </v-btn>
            <v-btn
              v-else
              color="primary"
              variant="flat"
              append-icon="mdi-check"
              @click="exit"
            >
              Finish
            </v-btn>
          </div>
        </div>
      </v-container>
    </div>
  </div>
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
