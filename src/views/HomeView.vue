<script setup lang="ts">
import { useHead } from '@unhead/vue'
import AboutSection from '@/components/AboutSection.vue'
import ExperienceSection from '@/components/ExperienceSection.vue'
import HeroSection from '@/components/HeroSection.vue'
import ProjectsSection from '@/components/ProjectsSection.vue'
import SkillsSection from '@/components/SkillsSection.vue'
import { pageHead, website } from '@/lib/head'
import person from '@/person.json'

const head = pageHead({
  title: 'Takunda Chidanika - Software & AI Engineer in Harare, Zimbabwe',
  description: 'Takunda Chidanika is a software and AI engineer in Harare, Zimbabwe. He turns stubborn business problems into dependable fintech and insurtech systems.',
  ogDescription: 'Software and AI engineer in Harare, Zimbabwe. I turn stubborn business problems into dependable systems.',
  path: '/',
})
useHead({ ...head, script: [{ type: 'application/ld+json', innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@graph': [website, person] }) }] })
</script>

<template>
  <div class="band band-dark hero-band">
    <div class="wrap"><HeroSection /></div>
  </div>
  <div class="band band-light">
    <div class="wrap"><AboutSection :index="0" /></div>
  </div>
  <div class="band band-dark">
    <div class="wrap"><ExperienceSection :index="1" /></div>
  </div>
  <div class="band band-light">
    <div class="wrap"><SkillsSection :index="2" /></div>
  </div>
  <div class="band band-dark">
    <div class="wrap"><ProjectsSection :index="3" /></div>
  </div>
</template>
