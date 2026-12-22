<script setup lang="ts">
// Image carousel: buttons, swipe, arrow keys, and auto-play that loops.
// Auto-play pauses on hover or focus, when the tab is hidden, and for good
// once the visitor takes control. A single image is shown without controls.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { asset, content, type Picture } from '@/content'
import { prefersCalm } from '@/lib/motion'
import FramedImage from './FramedImage.vue'

const props = defineProps<{ slides: (Picture & { dark?: boolean })[]; heading: string }>()

const L = content.projects.labels
const MS = 5000
const n = computed(() => props.slides.length)
const many = computed(() => n.value > 1)

const car = ref<HTMLElement>()
const track = ref<HTMLElement>()
const current = ref(0)
const paused = ref(false) // the visitor paused it, or asked the system for less motion
const playing = ref(false)
const lap = ref(0) // restarts the progress line on every slide
const wanted = ref([0]) // slides whose image should load now rather than lazily

let timer: ReturnType<typeof setTimeout> | undefined
let scrollTimer: ReturnType<typeof setTimeout> | undefined
let io: IntersectionObserver | undefined
let hover = false, focus = false, visible = false

const width = () => track.value!.scrollWidth / n.value

function show(k: number) {
  current.value = k
  const next = (k + 1) % n.value // have the next image ready before it slides in
  if (!wanted.value.includes(next)) wanted.value.push(next)
}
function go(k: number) {
  k = (k + n.value) % n.value
  track.value?.scrollTo({ left: k * width() })
  show(k)
}
function stop() {
  clearTimeout(timer)
  playing.value = false
}
function play() {
  stop()
  if (paused.value || hover || focus || !visible || document.hidden) return
  playing.value = true
  lap.value++
  timer = setTimeout(() => { go(current.value + 1); play() }, MS)
}
function setPaused(p: boolean) {
  paused.value = p
  play()
}
const step = (dir: number) => { go(current.value + dir); setPaused(true) }
const takeOver = () => { if (!paused.value) setPaused(true) }

function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') { e.preventDefault(); step(1) }
  if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
}
// a swipe or drag moved the track: work out which slide is showing
function onScroll() {
  clearTimeout(scrollTimer)
  scrollTimer = setTimeout(() => {
    const k = Math.round(track.value!.scrollLeft / width())
    if (k !== current.value) show(k)
  }, 90)
}
const setHover = (v: boolean) => { hover = v; play() }
const setFocus = (v: boolean) => { focus = v; play() }

onMounted(() => {
  if (!many.value || !car.value) return
  if (prefersCalm()) paused.value = true
  document.addEventListener('visibilitychange', play)
  io = new IntersectionObserver(es => { visible = es[0].isIntersecting; play() }, { threshold: 0.5 })
  io.observe(car.value)
})
onBeforeUnmount(() => {
  stop()
  clearTimeout(scrollTimer)
  io?.disconnect()
  document.removeEventListener('visibilitychange', play)
})
</script>

<template>
  <div v-reveal class="pmedia reveal">
    <h2 class="pmedia-h mono">{{ heading }}</h2>
    <div
      ref="car"
      class="car"
      :class="{ playing }"
      :data-carousel="many ? '' : undefined"
      :style="`--car-ms:${MS}ms`"
      @mouseenter="setHover(true)"
      @mouseleave="setHover(false)"
      @focusin="setFocus(true)"
      @focusout="setFocus(false)"
    >
      <div
        ref="track"
        class="car-track"
        :tabindex="many ? 0 : undefined"
        :aria-label="many ? heading : undefined"
        @keydown="many && onKey($event)"
        @pointerdown.passive="takeOver"
        @touchstart.passive="takeOver"
        @wheel.passive="takeOver"
        @scroll.passive="many && onScroll()"
      >
        <figure v-for="(f, i) in slides" :key="f.src" class="car-slide" :class="{ 'is-active': i === current, 'car-dark': f.dark }">
          <FramedImage class="car-frame" :href="asset(f.src)" :title="L.open" :src="asset(f.src)" :alt="f.alt" :width="f.w" :height="f.h" :eager="wanted.includes(i)" />
          <figcaption>{{ f.caption }}</figcaption>
        </figure>
      </div>
      <template v-if="many">
        <div class="car-progress" aria-hidden="true"><i :key="lap"></i></div>
        <div class="car-nav">
          <button class="car-btn" type="button" :aria-label="L.prev" @click="step(-1)"><span aria-hidden="true">←</span></button>
          <span class="car-count mono"><b>{{ current + 1 }}</b> / {{ n }}</span>
          <button class="car-btn" type="button" :aria-label="L.next" @click="step(1)"><span aria-hidden="true">→</span></button>
          <button class="car-btn car-toggle" type="button" :aria-label="paused ? L.play : L.pause" @click="setPaused(!paused)">
            <span aria-hidden="true">{{ paused ? '▶' : '❚❚' }}</span>
          </button>
        </div>
      </template>
    </div>
  </div>
</template>
