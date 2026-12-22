<script setup lang="ts">
// Projects in one row that scrolls sideways, with arrow buttons and a progress bar.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { content, projects } from '@/content'
import GhostWord from './GhostWord.vue'
import ProjectCard from './ProjectCard.vue'
import SectionHeading from './SectionHeading.vue'

defineProps<{ index: number }>()
const p = content.projects
const L = p.labels

const list = ref<HTMLElement>()
const atStart = ref(true)
const atEnd = ref(false)
const fits = ref(false)
const bar = ref(0.3)

const step = () => {
  const el = list.value!
  return el.children[0].getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || '0')
}
const move = (dir: number) => list.value?.scrollBy({ left: dir * step() })

function sync() {
  const el = list.value
  if (!el) return
  const max = el.scrollWidth - el.clientWidth
  bar.value = Math.min(1, (el.scrollLeft + el.clientWidth) / el.scrollWidth)
  atStart.value = el.scrollLeft < 4
  atEnd.value = el.scrollLeft > max - 4
  fits.value = max < 4
}

function onKey(e: KeyboardEvent) {
  if (e.target !== list.value) return
  if (e.key === 'ArrowRight') { e.preventDefault(); move(1) }
  if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1) }
}

onMounted(() => { sync(); window.addEventListener('resize', sync) })
onBeforeUnmount(() => window.removeEventListener('resize', sync))
</script>

<template>
  <section id="work" :class="{ 'hl-fits': fits }">
    <GhostWord :word="p.ghost" />
    <SectionHeading :index="index" :label="p.label" :title="p.title">
      <template #default="{ html }">
        <div class="sec-head">
          <h2 v-reveal class="sec-title reveal wt" v-html="html"></h2>
          <div class="hl-nav">
            <button class="car-btn car-btn-light" type="button" :disabled="atStart" :aria-label="L.left" @click="move(-1)"><span aria-hidden="true">←</span></button>
            <button class="car-btn car-btn-light" type="button" :disabled="atEnd" :aria-label="L.right" @click="move(1)"><span aria-hidden="true">→</span></button>
          </div>
        </div>
      </template>
    </SectionHeading>
    <div ref="list" class="pgrid" tabindex="0" role="group" :aria-label="L.list" @scroll.passive="sync" @keydown="onKey">
      <ProjectCard v-for="(it, i) in projects" :key="it.slug" :project="it" :number="i + 1" />
    </div>
    <div class="hl-bar" aria-hidden="true"><i :style="{ transform: `scaleX(${bar})` }"></i></div>
  </section>
</template>
