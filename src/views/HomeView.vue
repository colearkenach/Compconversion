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
      icon: 'mdi-account-group-outline',
      to: '/characters',
    },
    {
      title: 'Compendium',
      text: 'Ancestries, skills, gear, magic & tech items, fighting styles.',
      icon: 'mdi-book-open-page-variant-outline',
      to: '/compendium',
    },
    {
      title: 'Dice',
      text: 'D12 checks with successes, Fatigue and rank 4 advantage.',
      icon: 'mdi-dice-d12-outline',
      to: '/dice',
    },
  ]
</script>

<template>
  <v-container
    class="py-8"
    style="max-width: 1100px"
  >
    <div class="d-flex align-center mb-2">
      <v-img
        src="/icons/icon.svg"
        max-width="56"
        class="mr-4"
        alt=""
      />
      <div>
        <h1 class="text-h4">Inversion Companion</h1>
        <div class="text-medium-emphasis">
          A character builder and reference for the Inversion RPG ({{ RULES_VERSION }}).
        </div>
      </div>
    </div>
    <div class="my-6 d-flex flex-wrap gap-2">
      <v-btn
        color="primary"
        size="large"
        prepend-icon="mdi-plus"
        @click="newCharacter"
      >
        New character
      </v-btn>
      <v-btn
        variant="tonal"
        size="large"
        prepend-icon="mdi-book-open-variant"
        to="/compendium/rules"
      >
        Read the rules
      </v-btn>
    </div>

    <v-row>
      <v-col
        v-for="t in tiles"
        :key="t.to"
        cols="12"
        md="4"
      >
        <v-card
          :to="t.to"
          height="100%"
          class="pa-2"
        >
          <v-card-item
            :prepend-icon="t.icon"
            :title="t.title"
          />
          <v-card-text>{{ t.text }}</v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <template v-if="recent.length">
      <h2 class="text-h6 mt-8 mb-3">Recent characters</h2>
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
      class="mt-8"
      density="comfortable"
    >
      Characters are saved in this browser only. Use Export on the Characters page to back them up
      or move them to another device.
    </v-alert>
  </v-container>
</template>
