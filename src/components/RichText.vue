<script setup lang="ts">
  import { computed } from 'vue'

  // Renders rulebook text: "- " lines are bullets, "### " lines are sub-headings.
  const props = defineProps<{ text: string }>()

  type Block = { kind: 'p' | 'h'; text: string } | { kind: 'ul'; items: string[] }

  const blocks = computed<Block[]>(() => {
    const out: Block[] = []
    for (const raw of (props.text ?? '').split('\n')) {
      const line = raw.trim()
      if (!line) continue
      if (line.startsWith('### ')) out.push({ kind: 'h', text: line.slice(4) })
      else if (line.startsWith('- ')) {
        const last = out[out.length - 1]
        if (last && last.kind === 'ul') last.items.push(line.slice(2))
        else out.push({ kind: 'ul', items: [line.slice(2)] })
      } else out.push({ kind: 'p', text: line })
    }
    return out
  })
</script>

<template>
  <div class="rich-text">
    <template
      v-for="(b, i) in blocks"
      :key="i"
    >
      <h4
        v-if="b.kind === 'h'"
        class="text-subtitle-2"
      >
        {{ b.text }}
      </h4>
      <ul v-else-if="b.kind === 'ul'">
        <li
          v-for="(item, j) in b.items"
          :key="j"
        >
          {{ item }}
        </li>
      </ul>
      <p v-else>{{ b.text }}</p>
    </template>
  </div>
</template>
