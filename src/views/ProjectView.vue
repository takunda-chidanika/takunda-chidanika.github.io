<script setup lang="ts">
// The one page component behind every project. The address picks the project:
// /project-<slug> shows the entry with that slug from content.json.
import { useHead } from '@unhead/vue'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import CopyLinkButton from '@/components/CopyLinkButton.vue'
import ImageCarousel from '@/components/ImageCarousel.vue'
import { content, projectPath, projects, SITE } from '@/content'
import { pageHead, website } from '@/lib/head'
import { stripTags, words } from '@/lib/text'
import person from '@/person.json'
import NotFoundView from './NotFoundView.vue'

const route = useRoute()
const p = computed(() => projects.find(x => x.slug === route.params.slug))
const next = computed(() => projects[(projects.indexOf(p.value!) + 1) % projects.length])
const L = content.projects.labels

// the diagram first, then at most 4 screens
const slides = computed(() => {
  const x = p.value
  if (!x) return []
  return [...(x.diagram ? [{ ...x.diagram, dark: true }] : []), ...(x.shots ?? []).slice(0, 4)]
})
const heading = computed(() => (p.value?.shots?.length ? L.gallery : L.architecture))

useHead(() => {
  const x = p.value
  if (!x) return {}
  const title = stripTags(x.title), description = x.metaDescription
  return {
    ...pageHead({ title: `${title} - Takunda Chidanika`, description, path: projectPath(x) }),
    script: [{
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          website,
          person,
          {
            '@type': 'CreativeWork',
            '@id': SITE + projectPath(x) + '#project',
            name: title,
            description,
            url: SITE + projectPath(x),
            inLanguage: 'en',
            isPartOf: { '@id': website['@id'] },
            author: { '@id': person['@id'] },
          },
        ],
      }),
    }],
  }
})
</script>

<template>
  <NotFoundView v-if="!p" />
  <template v-else>
    <div class="band band-dark">
      <div class="wrap">
        <section class="page-head">
          <RouterLink class="back-link mono" :to="{ path: '/', hash: '#work' }"><span aria-hidden="true">←</span> {{ content.projects.back }}</RouterLink>
          <div class="kicker">{{ p.type }}</div>
          <h1 v-reveal class="reveal wt" v-html="words(p.title)"></h1>
          <p v-reveal class="lede reveal">{{ p.summary }}</p>
          <div v-reveal class="page-actions reveal">
            <a v-if="p.link" class="pill pill-accent" :href="p.link.href" target="_blank" rel="noopener noreferrer">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z" /></svg>
              {{ p.link.label }} <span aria-hidden="true">↗</span>
            </a>
            <CopyLinkButton :url="SITE + projectPath(p)" :label="content.projects.copy.label" :done="content.projects.copy.done" />
          </div>
        </section>
      </div>
    </div>

    <div class="band band-light">
      <div class="wrap">
        <section class="pdetail">
          <div class="pdetail-grid">
            <div v-reveal class="about-body reveal">
              <p v-for="t in p.body" :key="t" v-html="t"></p>
            </div>
            <aside v-reveal class="pfacts reveal">
              <div class="pfact"><div class="pfl mono">Type</div><div>{{ p.type }}</div></div>
              <div class="pfact"><div class="pfl mono">Tags</div><div class="ptags"><span v-for="t in p.tags" :key="t" class="ptag mono">{{ t }}</span></div></div>
              <div v-if="p.stack" class="pfact"><div class="pfl mono">{{ L.stack }}</div><div class="ptags"><span v-for="t in p.stack" :key="t" class="ptag mono">{{ t }}</span></div></div>
            </aside>
          </div>
          <ImageCarousel v-if="slides.length" :slides="slides" :heading="heading" />
          <RouterLink v-reveal class="pnext reveal" :to="projectPath(next)">
            <span class="pfl mono">Next project</span>
            <span class="pnext-t">{{ next.title }} <span class="arr" aria-hidden="true">→</span></span>
          </RouterLink>
        </section>
      </div>
    </div>
  </template>
</template>
