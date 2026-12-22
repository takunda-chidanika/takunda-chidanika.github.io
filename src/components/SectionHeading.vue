<script setup lang="ts">
// "03 / PROJECTS" label plus the section title that fills in word by word.
import { computed } from 'vue'
import { pad2, words } from '@/lib/text'

const props = defineProps<{ index: number; label: string; title: string }>()
const html = computed(() => words(props.title))
</script>

<template>
  <div class="sec-label mono"><span class="ix">{{ pad2(index) }}</span> / {{ label }}</div>
  <slot :html="html">
    <h2 v-reveal class="sec-title reveal wt" v-html="html"></h2>
  </slot>
</template>
