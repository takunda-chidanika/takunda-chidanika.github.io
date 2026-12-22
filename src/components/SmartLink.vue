<script setup lang="ts">
// One link component for everything in content.json: outside sites open in a
// new tab, "#section" links scroll on the landing page and route back to it
// from a project page, and site paths go through the router without a reload.
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const props = defineProps<{ href: string }>()
const route = useRoute()

// #top and #contact exist on every page, so they always stay on the current one
const everywhere = ['#top', '#contact']

const kind = computed(() => {
  const h = props.href
  if (/^https?:\/\//.test(h)) return 'external'
  if (/^(mailto:|tel:)/.test(h)) return 'plain'
  if (h.startsWith('#')) return everywhere.includes(h) || route.path === '/' ? 'plain' : 'home'
  return 'route'
})
</script>

<template>
  <a v-if="kind === 'external'" :href="href" target="_blank" rel="noopener noreferrer"><slot /></a>
  <a v-else-if="kind === 'plain'" :href="href"><slot /></a>
  <RouterLink v-else-if="kind === 'home'" :to="{ path: '/', hash: href }"><slot /></RouterLink>
  <RouterLink v-else :to="href"><slot /></RouterLink>
</template>
