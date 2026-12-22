<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{ url: string; label: string; done: string }>()
const copied = ref(false)

async function copy() {
  let ok = false
  try {
    await navigator.clipboard.writeText(props.url)
    ok = true
  } catch {
    // older browsers, or the clipboard is blocked: fall back to a hidden text box
    const t = document.createElement('textarea')
    t.value = props.url
    t.style.position = 'fixed'
    t.style.opacity = '0'
    document.body.appendChild(t)
    t.select()
    try { ok = document.execCommand('copy') } catch { /* nothing more to try */ }
    t.remove()
  }
  if (!ok) return
  copied.value = true
  setTimeout(() => (copied.value = false), 2200)
}
</script>

<template>
  <button class="pill pill-on-dark copy-link" :class="{ copied }" type="button" @click="copy">
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5" /><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5" /></svg>
    <span class="copy-t">{{ copied ? done : label }}</span>
  </button>
  <span class="sr-only" role="status" aria-live="polite">{{ copied ? done : '' }}</span>
</template>
