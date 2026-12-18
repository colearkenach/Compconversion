import localforage from 'localforage'
import { defineStore } from 'pinia'
import { ref, toRaw, watch } from 'vue'
import { newCharacter, normalizeCharacter, uid, type Character } from '@/rules/character'

const STORAGE_KEY = 'inversion.characters'

const storage = localforage.createInstance({ name: 'inversion-companion', storeName: 'characters' })

export const useCharacterStore = defineStore('characters', () => {
  const characters = ref<Character[]>([])
  const loaded = ref(false)
  let saveTimer: ReturnType<typeof setTimeout> | undefined

  async function load() {
    if (loaded.value) return
    try {
      const raw = await storage.getItem<unknown[]>(STORAGE_KEY)
      characters.value = Array.isArray(raw) ? raw.map(normalizeCharacter) : []
    } catch (e) {
      console.error('Could not load characters', e)
      characters.value = []
    }
    loaded.value = true
  }

  async function persist() {
    // Store plain objects: IndexedDB can't clone Vue proxies.
    await storage.setItem(STORAGE_KEY, JSON.parse(JSON.stringify(toRaw(characters.value))))
  }

  watch(
    characters,
    () => {
      if (!loaded.value) return
      clearTimeout(saveTimer)
      saveTimer = setTimeout(() => void persist(), 300)
    },
    { deep: true }
  )

  function byId(id: string) {
    return characters.value.find(c => c.id === id)
  }

  function create(name?: string) {
    const c = newCharacter(name)
    characters.value.unshift(c)
    return byId(c.id)!
  }

  function add(list: Character[]) {
    characters.value.unshift(...list)
  }

  function duplicate(id: string) {
    const src = byId(id)
    if (!src) return undefined
    const copy = normalizeCharacter(JSON.parse(JSON.stringify(src)))
    copy.id = uid()
    copy.name = `${src.name} (copy)`
    copy.created = copy.updated = Date.now()
    characters.value.unshift(copy)
    return byId(copy.id)
  }

  function remove(id: string) {
    characters.value = characters.value.filter(c => c.id !== id)
  }

  function touch(c: Character) {
    c.updated = Date.now()
  }

  return { characters, loaded, load, persist, byId, create, add, duplicate, remove, touch }
})
