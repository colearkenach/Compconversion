<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { ANCESTRY_BY_ID, MAX_LEVEL } from '@/data'
  import BudgetBar from '@/components/build/BudgetBar.vue'
  import SkillEditor from '@/components/build/SkillEditor.vue'
  import GearEditor from '@/components/build/GearEditor.vue'
  import AdvancementEditor from '@/components/build/AdvancementEditor.vue'
  import LanguagePicker from '@/components/build/LanguagePicker.vue'
  import StatsPanel from '@/components/StatsPanel.vue'
  import PlayPanel from '@/components/sheet/PlayPanel.vue'
  import { backgroundName, knownLanguages } from '@/rules/budget'
  import { useBudgetLog } from '@/composables/budgetLog'
  import { useCharacterStore } from '@/stores/characters'

  const props = defineProps<{ id: string }>()
  const store = useCharacterStore()
  const route = useRoute()
  const router = useRouter()
  const c = computed(() => store.byId(props.id))
  useBudgetLog(c)
  const tabs = ['play', 'skills', 'advancement', 'gear', 'notes'] as const
  const tab = ref<(typeof tabs)[number]>(
    tabs.includes(route.query.tab as never) ? (route.query.tab as never) : 'play'
  )
  watch(tab, v => router.replace({ query: { tab: v } }))

  watch(
    () => {
      if (!c.value) return ''
      const { updated: _updated, ...rest } = c.value
      return JSON.stringify(rest)
    },
    () => c.value && store.touch(c.value)
  )

  const print = () => window.print()

  const subtitle = computed(() => {
    const ch = c.value
    if (!ch) return ''
    return [
      `Level ${ch.level}`,
      ch.ancestries.map(a => ANCESTRY_BY_ID[a]?.name).join(' / '),
      ch.backgrounds.map(b => backgroundName(ch, b)).join(', '),
    ]
      .filter(Boolean)
      .join(' · ')
  })
</script>

<template>
  <v-container
    v-if="c"
    style="max-width: 1300px"
  >
    <div class="d-flex flex-wrap align-center gap-2 mb-4">
      <v-avatar
        v-if="c.portrait"
        size="72"
        rounded="lg"
      >
        <v-img
          :src="c.portrait"
          cover
          alt=""
        />
      </v-avatar>
      <div class="mr-auto">
        <h1 class="text-h4">{{ c.name || 'Unnamed' }}</h1>
        <div class="text-medium-emphasis">{{ subtitle }}</div>
      </div>
      <v-select
        v-model="c.level"
        :items="Array.from({ length: MAX_LEVEL }, (_, i) => i + 1)"
        label="Level"
        density="compact"
        style="max-width: 110px"
        class="no-print"
      />
      <BudgetBar
        :character="c"
        class="no-print"
      />
      <v-btn
        variant="tonal"
        prepend-icon="mdi-hammer-wrench"
        :to="{ name: 'builder', params: { id } }"
        class="no-print"
      >
        Builder
      </v-btn>
      <v-btn
        variant="text"
        icon="mdi-printer-outline"
        aria-label="Print"
        class="no-print"
        @click="print"
      />
    </div>

    <StatsPanel
      :character="c"
      editable
      class="mb-4"
    />

    <v-tabs
      v-model="tab"
      color="primary"
      class="mb-4 no-print"
    >
      <v-tab
        value="play"
        prepend-icon="mdi-sword-cross"
      >
        Play
      </v-tab>
      <v-tab
        value="skills"
        prepend-icon="mdi-star-four-points-outline"
      >
        Skills
      </v-tab>
      <v-tab
        value="advancement"
        prepend-icon="mdi-stairs-up"
      >
        Advancement
      </v-tab>
      <v-tab
        value="gear"
        prepend-icon="mdi-bag-personal-outline"
      >
        Gear
      </v-tab>
      <v-tab
        value="notes"
        prepend-icon="mdi-notebook-outline"
      >
        Notes
      </v-tab>
    </v-tabs>

    <v-window
      v-model="tab"
      :touch="false"
    >
      <v-window-item value="play"><PlayPanel :character="c" /></v-window-item>
      <v-window-item value="skills"><SkillEditor :character="c" /></v-window-item>
      <v-window-item value="advancement">
        <v-alert
          type="info"
          variant="tonal"
          density="compact"
          class="mb-4"
        >
          You may spend Skill Points during any rest. Each level grants more Skill Points: raise
          your level above.
        </v-alert>
        <AdvancementEditor :character="c" />
      </v-window-item>
      <v-window-item value="gear"><GearEditor :character="c" /></v-window-item>
      <v-window-item value="notes">
        <v-row>
          <v-col
            cols="12"
            md="6"
          >
            <v-card
              title="Rumors"
              class="mb-4"
            >
              <v-list density="compact">
                <v-list-item
                  v-for="(r, i) in c.rumors"
                  :key="i"
                  :title="r.text || '—'"
                  :subtitle="r.isTrue ? 'True' : 'False'"
                  lines="two"
                />
              </v-list>
            </v-card>
            <v-card
              title="Languages"
              :subtitle="knownLanguages(c).join(', ')"
            >
              <v-card-text><LanguagePicker :character="c" /></v-card-text>
            </v-card>
          </v-col>
          <v-col
            cols="12"
            md="6"
          >
            <v-card title="Notes">
              <v-card-text class="d-flex flex-column gap-2">
                <v-textarea
                  v-model="c.appearance"
                  label="Appearance & personality"
                  rows="3"
                  auto-grow
                />
                <v-textarea
                  v-model="c.notes"
                  label="Session notes, contacts, quests…"
                  rows="12"
                  auto-grow
                />
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
      </v-window-item>
    </v-window>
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
