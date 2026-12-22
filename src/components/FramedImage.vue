<script setup lang="ts">
// An image in a frame that shimmers while it loads, fades the image in when it
// arrives, and says so if it fails. Pass href to make the frame a link to the full image.
import { onMounted, ref } from 'vue'

const props = defineProps<{
  src: string
  alt: string
  width: number
  height: number
  eager?: boolean
  href?: string
  title?: string
}>()

const img = ref<HTMLImageElement>()
const state = ref<'' | 'ld' | 'er'>('')

// the image may have finished (or failed) before this component woke up
onMounted(() => {
  const el = img.value
  if (!el?.complete) return
  if (el.naturalWidth) state.value = 'ld'
  else if (props.eager) state.value = 'er'
})
</script>

<template>
  <component :is="href ? 'a' : 'span'" class="ph" :class="state" :href="href" :target="href ? '_blank' : undefined" :rel="href ? 'noopener' : undefined" :title="title">
    <img ref="img" :src="src" :alt="alt" :width="width" :height="height" :loading="eager ? 'eager' : 'lazy'" decoding="async" @load="state = 'ld'" @error="state = 'er'">
  </component>
</template>
