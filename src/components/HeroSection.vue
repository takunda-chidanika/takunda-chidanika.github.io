<script setup lang="ts">
import { content } from '@/content'
import { words } from '@/lib/text'
import LoopDiagram from './LoopDiagram.vue'
import SmartLink from './SmartLink.vue'

const h = content.hero
const title = words(h.title)
</script>

<template>
  <section class="hero">
    <div class="hero-grid">
      <div class="hero-copy">
        <div class="kicker">{{ h.kicker }}</div>
        <h1 v-reveal class="reveal wt" v-html="title"></h1>
        <p v-reveal class="lede reveal">{{ h.lede }}</p>
        <div v-reveal class="hero-actions reveal">
          <SmartLink class="btn btn-light" :href="h.primaryCta.href">{{ h.primaryCta.label }} <span class="arr" aria-hidden="true">→</span></SmartLink>
          <SmartLink v-if="h.secondaryCta" class="pill" :href="h.secondaryCta.href">{{ h.secondaryCta.label }}</SmartLink>
        </div>
        <div v-reveal class="hero-social mono reveal">
          <a v-for="s in h.social" :key="s.href" :href="s.href" target="_blank" rel="noopener noreferrer">{{ s.label }} <span class="ar" aria-hidden="true">↗</span></a>
        </div>
      </div>
      <div v-reveal class="hero-visual reveal">
        <div class="hero-loop">
          <LoopDiagram :loop="h.loop" />
          <span class="hv-badge"><span class="lv"></span>{{ h.badge }}</span>
          <span class="hv-tag">{{ h.tag }}</span>
        </div>
      </div>
    </div>
    <div v-if="h.trust.length" v-reveal class="hero-trust mono reveal">
      <span v-for="t in h.trust" :key="t"><span class="tick">✓</span> {{ t }}</span>
    </div>
  </section>
</template>
