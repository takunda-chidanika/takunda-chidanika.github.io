<script setup lang="ts">
import { asset, content } from '@/content'
import CodeCard from './CodeCard.vue'
import FramedImage from './FramedImage.vue'
import GhostWord from './GhostWord.vue'
import SectionHeading from './SectionHeading.vue'
import SmartLink from './SmartLink.vue'
import StorySteps from './StorySteps.vue'

defineProps<{ index: number }>()
const a = content.about
</script>

<template>
  <section id="about">
    <GhostWord :word="a.ghost" />
    <SectionHeading :index="index" :label="a.label" :title="a.title" />
    <div class="about-grid">
      <div v-reveal class="about-body reveal">
        <div v-if="a.photo" class="me">
          <FramedImage :src="asset(a.photo.src)" :alt="a.photo.alt" :width="112" :height="112" />
          <div><div class="me-n">{{ a.photo.name }}</div><div class="me-r">{{ a.photo.role }}</div></div>
        </div>
        <p v-for="p in a.paragraphs" :key="p" v-html="p"></p>
        <SmartLink v-if="a.more" class="more-link" :href="a.more.href">{{ a.more.label }} <span class="arr" aria-hidden="true">→</span></SmartLink>
      </div>
      <CodeCard v-if="a.code" :code="a.code" />
    </div>
    <StorySteps v-if="a.steps.length" :heading="a.stepsHeading" :steps="a.steps" />
    <div v-if="a.closing.length" v-reveal class="about-body reveal" style="margin-top:48px">
      <p v-for="p in (a.closing as string[])" :key="p" v-html="p"></p>
    </div>
  </section>
</template>
