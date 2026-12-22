<script setup lang="ts">
// Zimbabwe flag that pops in once, early in a visit: shown at 1.4s, hidden at
// about 4.6s, then removed. Skipped entirely when less motion is requested.
import { onMounted, ref } from 'vue'
import { prefersCalm } from '@/lib/motion'

const here = ref(true)
const show = ref(false)

onMounted(() => {
  if (prefersCalm()) return void (here.value = false)
  setTimeout(() => {
    show.value = true
    setTimeout(() => {
      show.value = false
      setTimeout(() => (here.value = false), 700)
    }, 3200)
  }, 1400)
})
</script>

<template>
  <div v-if="here" class="zw-flag" :class="{ show }" aria-hidden="true">
    <svg width="136" height="76" viewBox="0 0 212 112">
      <defs>
        <filter id="zwwave" x="-10%" y="-15%" width="125%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.05" numOctaves="2" seed="7" result="n">
            <animate attributeName="baseFrequency" values="0.012 0.05;0.018 0.075;0.012 0.05" dur="2s" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <rect x="0" y="0" width="4" height="112" rx="2" fill="#8d887d" />
      <g class="cloth">
        <g filter="url(#zwwave)">
          <g transform="translate(6,4)">
            <rect y="0" width="200" height="14.3" fill="#009739" />
            <rect y="14.3" width="200" height="14.3" fill="#FFD100" />
            <rect y="28.6" width="200" height="14.3" fill="#EF3340" />
            <rect y="42.9" width="200" height="14.3" fill="#000000" />
            <rect y="57.2" width="200" height="14.3" fill="#EF3340" />
            <rect y="71.5" width="200" height="14.3" fill="#FFD100" />
            <rect y="85.8" width="200" height="14.2" fill="#009739" />
            <path d="M0 0 L70 50 L0 100 Z" fill="#000000" />
            <path d="M0 5 L63 50 L0 95 Z" fill="#ffffff" />
            <path d="M24 33 L28.1 45.4 L41.2 45.4 L30.6 53.1 L34.6 65.5 L24 57.8 L13.4 65.5 L17.4 53.1 L6.8 45.4 L19.9 45.4 Z" fill="#EF3340" />
            <path d="M19.5 53.5 c0-4.5 3-7.5 6-7.5 l1-3 2 3.2 c3 .8 4.4 2.8 3.4 4.8 l-5 1.2 -1.2 4.3 c-2.2 .8-4.4 .2-6.2-3 z" fill="#FFD100" />
          </g>
        </g>
      </g>
    </svg>
  </div>
</template>
