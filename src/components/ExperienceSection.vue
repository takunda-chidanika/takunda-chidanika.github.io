<script setup lang="ts">
import { content } from '@/content'
import GhostWord from './GhostWord.vue'
import SectionHeading from './SectionHeading.vue'
import SmartLink from './SmartLink.vue'

defineProps<{ index: number }>()
const e = content.experience
</script>

<template>
  <section id="experience">
    <GhostWord :word="e.ghost" />
    <SectionHeading :index="index" :label="e.label" :title="e.title" />
    <ol class="tl">
      <li v-for="j in e.items" :key="j.when + j.org" v-reveal class="tl-item reveal">
        <div class="tl-when mono" v-html="j.when"></div>
        <div>
          <div class="tl-role">{{ j.role }}</div>
          <div class="tl-co mono">{{ j.org }}</div>
          <p class="tl-desc" v-html="j.desc"></p>
        </div>
      </li>
    </ol>
    <SmartLink class="more-link" :href="e.more.href">{{ e.more.label }} <span class="arr" aria-hidden="true">→</span></SmartLink>
  </section>
</template>
