<script setup lang="ts">
  import { ref } from 'vue'

  // Pick a character picture. It is shrunk to 320px before saving so browser storage stays small.
  const model = defineModel<string | null>({ required: true })
  const props = defineProps<{ size?: number }>()
  const input = ref<HTMLInputElement | null>(null)
  const error = ref('')
  const MAX = 320

  function onFile(e: Event) {
    error.value = ''
    const file = (e.target as HTMLInputElement).files?.[0]
    ;(e.target as HTMLInputElement).value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      error.value = 'Please choose an image file.'
      return
    }
    const reader = new FileReader()
    reader.onload = () => shrink(String(reader.result))
    reader.readAsDataURL(file)
  }

  function shrink(src: string) {
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, MAX / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height)
      model.value = canvas.toDataURL('image/jpeg', 0.85)
    }
    img.onerror = () => (error.value = 'That image could not be read.')
    img.src = src
  }
</script>

<template>
  <div class="d-flex flex-column align-center gap-2">
    <v-avatar
      :size="props.size ?? 160"
      rounded="lg"
      color="surface-light"
      class="cursor-pointer border"
      role="button"
      aria-label="Choose a picture"
      tabindex="0"
      @click="input?.click()"
      @keydown.enter="input?.click()"
    >
      <v-img
        v-if="model"
        :src="model"
        cover
        alt="Character picture"
      />
      <v-icon
        v-else
        icon="mdi-account-box-outline"
        size="64"
        color="primary"
      />
    </v-avatar>
    <div class="d-flex gap-2">
      <v-btn
        size="small"
        variant="tonal"
        prepend-icon="mdi-image-plus-outline"
        @click="input?.click()"
      >
        {{ model ? 'Change picture' : 'Add picture' }}
      </v-btn>
      <v-btn
        v-if="model"
        size="small"
        variant="text"
        @click="model = null"
      >
        Remove
      </v-btn>
    </div>
    <div
      v-if="error"
      class="text-error text-caption"
    >
      {{ error }}
    </div>
    <input
      ref="input"
      type="file"
      accept="image/*"
      hidden
      @change="onFile"
    />
  </div>
</template>
