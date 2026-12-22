<script setup lang="ts">
import { content } from '@/content'
import GhostWord from './GhostWord.vue'
import SectionHeading from './SectionHeading.vue'

defineProps<{ index: number }>()
const s = content.skills
const groups = s.sidebar.groups as { heading: string; items: { title: string; meta: string; note?: string }[] }[]
</script>

<template>
  <section id="skills">
    <GhostWord :word="s.ghost" />
    <SectionHeading :index="index" :label="s.label" :title="s.title" />
    <div class="grid-2">
      <div v-reveal class="reveal">
        <div v-for="r in s.rows" :key="r.label" class="skill-row">
          <div class="sk mono">{{ r.label }}</div>
          <div class="skill-chips"><span v-for="c in r.chips" :key="c" class="chip">{{ c }}</span></div>
        </div>
      </div>
      <aside v-reveal class="cert reveal">
        <div class="cseal">
          <div class="ring mono" v-html="s.sidebar.ring"></div>
          <div><h4>{{ s.sidebar.title }}</h4><div class="cmeta mono">{{ s.sidebar.meta }}</div></div>
        </div>
        <div v-for="g in groups" :key="g.heading" class="edu">
          <div class="eh mono">{{ g.heading }}</div>
          <div v-for="i in g.items" :key="i.title" class="edu-item">
            <b>{{ i.title }}<span v-if="i.note" class="etag mono">{{ i.note }}</span></b><span class="em mono">{{ i.meta }}</span>
          </div>
        </div>
      </aside>
    </div>
  </section>
</template>
