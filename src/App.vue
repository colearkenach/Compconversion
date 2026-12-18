<script setup lang="ts">
  import { onMounted, ref } from 'vue'
  import { useDisplay } from 'vuetify'
  import RollSnackbar from '@/components/RollSnackbar.vue'
  import { useCharacterStore } from '@/stores/characters'

  const store = useCharacterStore()
  const { mdAndUp } = useDisplay()
  const drawer = ref<boolean | null>(null)
  const version = APP_VERSION

  onMounted(() => store.load())

  const nav = [
    { title: 'Home', icon: 'mdi-home-outline', to: '/' },
    { title: 'Characters', icon: 'mdi-account-group-outline', to: '/characters' },
    { title: 'Compendium', icon: 'mdi-book-open-page-variant-outline', to: '/compendium' },
    { title: 'Dice', icon: 'mdi-dice-d10-outline', to: '/dice' },
  ]
</script>

<template>
  <v-app>
    <v-navigation-drawer
      v-model="drawer"
      :permanent="mdAndUp"
      width="220"
    >
      <v-list-item
        class="py-4"
        title="Inversion"
        subtitle="Companion"
        prepend-avatar="/icons/icon.svg"
        to="/"
      />
      <v-divider />
      <v-list
        nav
        density="comfortable"
      >
        <v-list-item
          v-for="n in nav"
          :key="n.to"
          :to="n.to"
          :exact="n.to === '/'"
          :prepend-icon="n.icon"
          :title="n.title"
        />
      </v-list>
      <template #append>
        <div class="pa-3 text-caption text-medium-emphasis">
          v{{ version }} · Inversion RPG Beta 3
        </div>
      </template>
    </v-navigation-drawer>
    <v-app-bar
      v-if="!mdAndUp"
      density="compact"
      flat
      color="surface"
    >
      <v-app-bar-nav-icon
        aria-label="Open navigation"
        @click="drawer = !drawer"
      />
      <v-app-bar-title>Inversion Companion</v-app-bar-title>
    </v-app-bar>
    <v-main>
      <div
        v-if="!store.loaded"
        class="d-flex justify-center pa-12"
      >
        <v-progress-circular
          indeterminate
          color="primary"
        />
      </div>
      <router-view v-else />
    </v-main>
    <RollSnackbar />
  </v-app>
</template>
