<script setup lang="ts">
  import { RULES_VERSION } from '@/data/rules'
  import { computed } from 'vue'
  import { useRouter } from 'vue-router'
  import { useCharacterStore } from '@/stores/characters'

  const store = useCharacterStore()
  const router = useRouter()
  const recent = computed(() =>
    [...store.characters].sort((a, b) => b.updated - a.updated).slice(0, 3)
  )

  function newCharacter() {
    const c = store.create()
    router.push({ name: 'builder', params: { id: c.id } })
  }

  const tiles = [
    {
      title: 'Characters',
      text: 'Build, level and play your adventurers.',
      to: '/characters',
    },
    {
      title: 'Compendium',
      text: 'Ancestries, skills, gear, magic & tech items, fighting styles.',
      to: '/compendium',
    },
    {
      title: 'Dice',
      text: 'D12 checks with successes, Fatigue and rank 4 two-dice rolls.',
      to: '/dice',
    },
  ]
</script>

<template>
  <div>
    <v-theme-provider
      theme="ink"
      with-background
      class="home-hero"
    >
      <div class="home-inner">
        <div class="kicker">Tabletop roleplaying game companion</div>
        <h1 class="home-title">Inversion</h1>
        <p class="home-copy">
          Build, level and play characters for the Inversion RPG ({{ RULES_VERSION }}). Science
          Fantasy in the Post-Post-Apocalypse.
        </p>
        <div class="d-flex flex-wrap gap-2 mt-6">
          <v-btn
            color="secondary"
            variant="flat"
            size="large"
            append-icon="mdi-arrow-top-right"
            @click="newCharacter"
          >
            New character
          </v-btn>
          <v-btn
            variant="outlined"
            size="large"
            to="/compendium/rules"
          >
            Read the rules
          </v-btn>
        </div>
      </div>
    </v-theme-provider>

    <v-container
      class="py-10"
      style="max-width: 1100px"
    >
      <v-row>
        <v-col
          v-for="(t, i) in tiles"
          :key="t.to"
          cols="12"
          md="4"
        >
          <v-card
            :to="t.to"
            height="100%"
            class="pa-2"
          >
            <v-card-item>
              <div class="kicker mb-1">{{ String(i + 1).padStart(2, '0') }}</div>
              <v-card-title class="px-0">{{ t.title }}</v-card-title>
            </v-card-item>
            <v-card-text>{{ t.text }}</v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <template v-if="recent.length">
        <div class="kicker mt-10 mb-3">Recent characters</div>
        <v-row>
          <v-col
            v-for="c in recent"
            :key="c.id"
            cols="12"
            md="4"
          >
            <v-card :to="{ name: 'sheet', params: { id: c.id } }">
              <v-card-item
                :title="c.name || 'Unnamed'"
                :subtitle="`Level ${c.level}`"
                prepend-icon="mdi-account-circle-outline"
              />
            </v-card>
          </v-col>
        </v-row>
      </template>

      <v-alert
        type="info"
        variant="tonal"
        class="mt-10"
        density="comfortable"
      >
        Characters are saved in this browser only. Use Export on the Characters page to back them up
        or move them to another device.
      </v-alert>
    </v-container>
  </div>
</template>

<style scoped>
  .home-hero {
    display: block;
    padding: 72px 0 64px;
    border-bottom: 1px solid var(--inv-line-light);
  }
  .home-inner {
    max-width: 1100px;
    margin: 0 auto;
    padding: 0 24px;
  }
  .home-title {
    font-family: var(--inv-display) !important;
    color: var(--inv-rust);
    font-size: clamp(3.5rem, 11vw, 8rem);
    line-height: 0.9;
    letter-spacing: -0.02em;
    margin: 12px 0 0;
  }
  .home-copy {
    max-width: 560px;
    margin-top: 24px;
    font-size: 1.1rem;
    line-height: 1.65;
  }
</style>
