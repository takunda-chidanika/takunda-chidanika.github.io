<script setup lang="ts">
import { content, projectPath, type Project } from '@/content'
import { pad2 } from '@/lib/text'

defineProps<{ project: Project; number: number }>()

// once the staggered entrance has played, drop its delay so hover is instant
const settle = (e: Event) => {
  const el = e.currentTarget as HTMLElement
  if (el.classList.contains('in')) el.classList.add('settled')
}
</script>

<template>
  <RouterLink v-reveal class="pcard reveal" :to="projectPath(project)" :style="`--i:${number - 1}`" @transitionend="settle">
    <div class="pix mono">{{ pad2(number) }}</div>
    <h3>{{ project.title }}</h3>
    <p>{{ project.summary }}</p>
    <div class="ptags"><span v-for="t in project.tags" :key="t" class="ptag mono">{{ t }}</span></div>
    <span class="plink mono">{{ content.projects.cardLink }} <span class="arr" aria-hidden="true">→</span></span>
  </RouterLink>
</template>
