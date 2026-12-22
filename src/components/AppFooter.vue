<script setup lang="ts">
import { content } from '@/content'
import SmartLink from './SmartLink.vue'

const f = content.footer
</script>

<template>
  <footer>
    <div class="wrap">
      <div class="footer-grid">
        <div class="f-brand">
          <SmartLink class="brand" href="#top"><span class="dot"></span>{{ f.brand }}</SmartLink>
          <p>{{ f.blurb }}</p>
        </div>
        <nav class="f-col" aria-label="Footer">
          <div class="fh">Site</div>
          <SmartLink v-for="l in f.siteLinks" :key="l.href" :href="l.href">{{ l.label }}</SmartLink>
        </nav>
        <div class="f-col">
          <div class="fh">Contact</div>
          <SmartLink v-for="l in f.contactLinks" :key="l.href" :href="l.href">{{ l.label }}</SmartLink>
        </div>
      </div>
      <div class="footer-in mono">
        <span>{{ f.copyright }}</span>
        <span>{{ f.tagline }}</span>
      </div>
    </div>
  </footer>
</template>
