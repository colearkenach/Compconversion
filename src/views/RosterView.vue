<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { ANCESTRY_BY_ID } from '@/data'
  import { backgroundName } from '@/rules/budget'
  import { exportCharacter, importCharacters } from '@/rules/io'
  import type { Character } from '@/rules/character'
  import { useCharacterStore } from '@/stores/characters'

  const store = useCharacterStore()
  const router = useRouter()
  const search = ref('')
  const confirmDelete = ref<Character | null>(null)
  const importError = ref('')
  const fileInput = ref<HTMLInputElement | null>(null)

  const list = computed(() => {
    const q = search.value.toLowerCase()
    return [...store.characters]
      .filter(c => !q || c.name.toLowerCase().includes(q))
      .sort((a, b) => b.updated - a.updated)
  })

  const describe = (c: Character) =>
    [
      c.ancestries.map(a => ANCESTRY_BY_ID[a]?.name).join(' / '),
      c.backgrounds.map(b => backgroundName(c, b)).join(', '),
    ]
      .filter(Boolean)
      .join(' · ') || 'Not built yet'

  function create() {
    const c = store.create()
    router.push({ name: 'builder', params: { id: c.id } })
  }

  function download(name: string, text: string) {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
    a.download = name
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const slug = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'character'

  function exportOne(c: Character) {
    download(`${slug(c.name)}.inversion.json`, exportCharacter(c))
  }

  function exportAll() {
    download(
      'inversion-characters.json',
      JSON.stringify({ kind: 'inversion-roster', characters: store.characters }, null, 2)
    )
  }

  async function onImport(e: Event) {
    importError.value = ''
    const files = (e.target as HTMLInputElement).files
    if (!files) return
    try {
      for (const f of Array.from(files)) store.add(importCharacters(await f.text()))
    } catch (err) {
      importError.value = `Could not import: ${(err as Error).message}`
    }
    ;(e.target as HTMLInputElement).value = ''
  }

  function doDelete() {
    if (confirmDelete.value) store.remove(confirmDelete.value.id)
    confirmDelete.value = null
  }
</script>

<template>
  <v-container style="max-width: 1100px">
    <div class="d-flex flex-wrap align-center gap-2 mb-4">
      <h1 class="text-h5 mr-auto">Characters</h1>
      <v-btn
        color="primary"
        prepend-icon="mdi-plus"
        @click="create"
      >
        New
      </v-btn>
      <v-btn
        variant="tonal"
        prepend-icon="mdi-upload"
        @click="fileInput?.click()"
      >
        Import
      </v-btn>
      <v-btn
        variant="tonal"
        prepend-icon="mdi-download"
        :disabled="!store.characters.length"
        @click="exportAll"
      >
        Export all
      </v-btn>
      <input
        ref="fileInput"
        type="file"
        accept=".json,application/json"
        multiple
        hidden
        @change="onImport"
      />
    </div>
    <v-alert
      v-if="importError"
      type="error"
      variant="tonal"
      class="mb-4"
      closable
    >
      {{ importError }}
    </v-alert>
    <v-text-field
      v-if="store.characters.length > 4"
      v-model="search"
      label="Search"
      prepend-inner-icon="mdi-magnify"
      class="mb-4"
      clearable
    />

    <v-card
      v-if="!store.characters.length"
      class="pa-8 text-center"
    >
      <v-icon
        size="48"
        icon="mdi-account-plus-outline"
        class="mb-2"
      />
      <div class="text-h6">No characters yet</div>
      <div class="text-medium-emphasis mb-4">Create one, or import an exported file.</div>
      <v-btn
        color="primary"
        @click="create"
      >
        Create a character
      </v-btn>
    </v-card>

    <v-row v-else>
      <v-col
        v-for="c in list"
        :key="c.id"
        cols="12"
        md="6"
      >
        <v-card>
          <v-card-item
            :title="c.name || 'Unnamed'"
            :subtitle="`Level ${c.level} · ${describe(c)}`"
          >
            <template #prepend>
              <v-avatar
                size="48"
                rounded="lg"
                color="surface-light"
              >
                <v-img
                  v-if="c.portrait"
                  :src="c.portrait"
                  cover
                  alt=""
                />
                <v-icon
                  v-else
                  icon="mdi-account-circle-outline"
                  color="primary"
                />
              </v-avatar>
            </template>
          </v-card-item>
          <v-card-actions>
            <v-btn
              :to="{ name: 'sheet', params: { id: c.id } }"
              color="primary"
              variant="tonal"
            >
              Sheet
            </v-btn>
            <v-btn :to="{ name: 'builder', params: { id: c.id } }">Edit build</v-btn>
            <v-spacer />
            <v-menu>
              <template #activator="{ props }">
                <v-btn
                  v-bind="props"
                  icon="mdi-dots-vertical"
                  variant="text"
                  aria-label="More actions"
                />
              </template>
              <v-list density="compact">
                <v-list-item
                  prepend-icon="mdi-content-copy"
                  title="Duplicate"
                  @click="store.duplicate(c.id)"
                />
                <v-list-item
                  prepend-icon="mdi-download"
                  title="Export"
                  @click="exportOne(c)"
                />
                <v-list-item
                  prepend-icon="mdi-delete-outline"
                  title="Delete"
                  base-color="error"
                  @click="confirmDelete = c"
                />
              </v-list>
            </v-menu>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <v-dialog
      :model-value="!!confirmDelete"
      max-width="420"
      @update:model-value="confirmDelete = null"
    >
      <v-card
        :title="`Delete ${confirmDelete?.name}?`"
        text="This removes the character from this browser. Export it first if you want a copy."
      >
        <v-card-actions>
          <v-spacer />
          <v-btn @click="confirmDelete = null">Cancel</v-btn>
          <v-btn
            color="error"
            @click="doDelete"
          >
            Delete
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>
