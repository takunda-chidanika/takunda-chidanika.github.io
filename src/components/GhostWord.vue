<script setup lang="ts">
// The huge faint word behind a section. It drifts sideways a little as the page scrolls.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { prefersCalm } from '@/lib/motion'

defineProps<{ word?: string }>()
const el = ref<HTMLElement>()

const drift = () => {
  const g = el.value
  if (!g?.parentElement) return
  const r = g.parentElement.getBoundingClientRect()
  if (r.bottom < 0 || r.top > window.innerHeight) return
  g.style.transform = `translateX(${((r.top / window.innerHeight) * 70).toFixed(1)}px)`
}

onMounted(() => {
  if (prefersCalm()) return
  window.addEventListener('scroll', drift, { passive: true })
  drift()
})
onBeforeUnmount(() => window.removeEventListener('scroll', drift))
</script>

<template>
  <div v-if="word" class="ghost-wrap" aria-hidden="true"><span ref="el" class="ghost">{{ word }}</span></div>
</template>
