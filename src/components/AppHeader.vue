<script setup lang="ts">
import { useRoute } from 'vue-router'
import { content } from '@/content'
import SmartLink from './SmartLink.vue'

defineProps<{ menuOpen: boolean }>()
defineEmits<{ toggle: [] }>()

const route = useRoute()
const { nav } = content
</script>

<template>
  <header class="nav">
    <div class="wrap nav-in">
      <SmartLink class="brand" :href="route.path === '/' ? '#top' : '/'"><span class="dot"></span>{{ nav.brand }}</SmartLink>
      <div class="nav-right">
        <SmartLink class="pill pill-solid nav-cta" :href="nav.cta.href">{{ nav.cta.label }}</SmartLink>
        <button class="pill menu-btn" type="button" :aria-expanded="menuOpen" aria-controls="menu" @click="$emit('toggle')">
          <span class="when-closed">Menu</span><span class="when-open">Close</span>
        </button>
      </div>
    </div>
  </header>
</template>
