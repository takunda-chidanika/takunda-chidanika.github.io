<script setup lang="ts">
// Code-editor card that introduces the person as a small Java class.
// It types itself out the first time it scrolls into view.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { isPreview, prefersCalm } from '@/lib/motion'
import { java } from '@/lib/text'

const props = defineProps<{ code: { file: string; lines: string[] } }>()
const html = props.code.lines.map(java).join('\n')

const card = ref<HTMLElement>()
const src = ref<HTMLElement>()
let io: IntersectionObserver | undefined
let timer: ReturnType<typeof setInterval> | undefined

function type() {
  const pre = src.value, box = card.value
  if (!pre || !box) return
  pre.style.minHeight = pre.offsetHeight + 'px'
  const parts: [Text, string][] = []
  const walk = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT)
  while (walk.nextNode()) parts.push([walk.currentNode as Text, (walk.currentNode as Text).data])
  parts.forEach(p => (p[0].data = ''))
  box.classList.add('typing')
  let i = 0, n = 0
  timer = setInterval(() => {
    for (let k = 0; k < 3 && i < parts.length; k++) {
      const [node, text] = parts[i]
      node.data = text.slice(0, ++n)
      if (n >= text.length) { i++; n = 0 }
    }
    if (i < parts.length) return
    clearInterval(timer)
    pre.style.minHeight = ''
    box.classList.remove('typing')
  }, 16)
}

onMounted(() => {
  if (prefersCalm() || isPreview() || !('IntersectionObserver' in window) || !card.value) return
  io = new IntersectionObserver(es => {
    if (!es[0].isIntersecting) return
    io?.disconnect()
    type()
  }, { threshold: 0.45 })
  io.observe(card.value)
})
onBeforeUnmount(() => { io?.disconnect(); clearInterval(timer) })
</script>

<template>
  <div ref="card" v-reveal class="code reveal">
    <div class="code-bar" aria-hidden="true"><i></i><i></i><i></i>{{ code.file }}</div>
    <pre ref="src" class="code-src" v-html="html"></pre>
  </div>
</template>
