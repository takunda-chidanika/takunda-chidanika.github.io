<script setup lang="ts">
// "How a problem becomes a system": hand-drawn boxes that pop in one after
// another, with arrows that draw themselves between them.
import { ref } from 'vue'

defineProps<{ heading: string; steps: { h: string; p: string }[] }>()

// hand-drawn (Excalidraw-style) outline: two slightly different passes of the
// same wobbly rectangle, stretched behind each step
const BOXES = [
  ['M3,4 C30,2.5 70,3.5 97.5,2.5 C98.5,30 97.5,70 98.5,96.5 C70,98 30,97 2.5,98 C1.5,70 2.5,30 3,4 Z',
   'M2,2.5 C32,4 68,2 98.5,4 C97,32 99,68 97.5,98 C68,96.5 32,98.5 1.5,96.5 C3,68 1.5,32 2,2.5'],
  ['M2.5,2.5 C30,4 70,2.5 98,3.5 C97,30 98.5,70 97.5,97.5 C70,96.5 30,98 3,97 C2,70 3,30 2.5,2.5 Z',
   'M3.5,3.5 C32,2 68,4 97,2.5 C98.5,32 97,68 98.5,96.5 C68,98.5 32,96.5 2,98 C1.5,68 3,32 3.5,3.5'],
]
const box = (i: number) => BOXES[i % BOXES.length]

const story = ref<HTMLElement>()
// drop the stagger delays once the entrance has played, so hover is instant
const settle = () => setTimeout(() => story.value?.classList.add('settled'), 3200)
</script>

<template>
  <div ref="story" v-reveal class="story reveal" @revealed="settle">
    <h3 class="story-h">{{ heading }}</h3>
    <ol class="flow">
      <template v-for="(s, i) in steps" :key="s.h">
        <li v-if="i" class="farrow" aria-hidden="true" :style="`--i:${i - 1}`">
          <svg viewBox="0 0 60 24" width="52" height="21">
            <path pathLength="1" d="M3,13 C16,9.5 36,15.5 55,11.5" /><path pathLength="1" d="M4,11.5 C18,14 38,10 54,12.5" /><path pathLength="1" d="M45,4.5 L56,12 L46,19.5" />
          </svg>
        </li>
        <li class="fstep" :class="{ 'fstep-end': i === steps.length - 1 }" :style="`--i:${i}`">
          <svg class="sk" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path class="sk-fill" :d="box(i)[0]" /><path :d="box(i)[0]" /><path :d="box(i)[1]" />
          </svg>
          <div class="sn">{{ i + 1 }}.</div>
          <h4>{{ s.h }}</h4>
          <p>{{ s.p }}</p>
        </li>
      </template>
    </ol>
  </div>
</template>
