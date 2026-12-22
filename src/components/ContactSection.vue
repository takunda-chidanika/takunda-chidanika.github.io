<script setup lang="ts">
import { content } from '@/content'
import { words } from '@/lib/text'

const c = content.contact
const title = words(c.title)
const links = c.links as { icon: string; label: string; value: string; href?: string }[]
// icons are stored as SVG paths with single quotes so they sit comfortably in JSON
const icon = (paths: string) => paths.replace(/'/g, '"')
const external = (href: string) => href.startsWith('http')
</script>

<template>
  <div id="contact" class="band contact-band no-notch">
    <div class="wrap">
      <div class="contact-in">
        <div class="ck mono">{{ c.kicker }}</div>
        <h2 v-reveal class="reveal wt" v-html="title"></h2>
        <div v-reveal class="crow reveal">
          <a class="btn btn-light" :href="c.cta.href">{{ c.cta.label }} <span class="arr" aria-hidden="true">→</span></a>
        </div>
        <div v-reveal class="clinks reveal">
          <component
            :is="l.href ? 'a' : 'div'"
            v-for="l in links"
            :key="l.label"
            class="clink"
            :href="l.href"
            :target="l.href && external(l.href) ? '_blank' : undefined"
            :rel="l.href && external(l.href) ? 'noopener noreferrer' : undefined"
          >
            <div class="cl mono">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="icon(l.icon)"></svg>{{ l.label }}
            </div>
            <div class="cv">{{ l.value }}</div>
          </component>
        </div>
      </div>
    </div>
  </div>
</template>
