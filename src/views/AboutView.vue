<script setup lang="ts">
// The About page: the longer account of who Takunda is. All of its text lives
// in content.json under "aboutPage" and is written into the page at build time.
import { useHead } from '@unhead/vue'
import FramedImage from '@/components/FramedImage.vue'
import SmartLink from '@/components/SmartLink.vue'
import { asset, content, SITE } from '@/content'
import { pageHead, website } from '@/lib/head'
import { words } from '@/lib/text'
import person from '@/person.json'

const a = content.aboutPage
const path = '/about'

useHead({
  ...pageHead({
    title: a.title,
    description: a.description,
    path,
    type: 'profile',
    image: { url: SITE + asset(a.photo.src), width: a.photo.w, height: a.photo.h, alt: a.photo.alt },
  }),
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        website,
        {
          '@type': 'ProfilePage',
          '@id': SITE + path + '#profilepage',
          url: SITE + path,
          name: a.title,
          description: a.description,
          inLanguage: 'en',
          isPartOf: { '@id': website['@id'] },
          about: { '@id': person['@id'] },
          mainEntity: person,
        },
      ],
    }),
  }],
})
</script>

<template>
  <div class="band band-dark">
    <div class="wrap">
      <section class="page-head">
        <RouterLink class="back-link mono" to="/"><span aria-hidden="true">←</span> {{ a.back }}</RouterLink>
        <div class="ab-head">
          <div>
            <div class="kicker">{{ a.kicker }}</div>
            <h1 v-reveal class="reveal wt" v-html="words(a.h1)"></h1>
            <p v-for="t in a.intro" :key="t" v-reveal class="lede reveal">{{ t }}</p>
          </div>
          <figure v-reveal class="ab-photo reveal">
            <FramedImage :src="asset(a.photo.src)" :alt="a.photo.alt" :width="a.photo.w" :height="a.photo.h" eager />
            <figcaption>{{ a.photo.caption }}</figcaption>
          </figure>
        </div>
      </section>
    </div>
  </div>

  <div class="band band-light">
    <div class="wrap">
      <section class="ab">
        <div v-for="s in a.sections" :key="s.h" v-reveal class="ab-row reveal">
          <h2>{{ s.h }}</h2>
          <div class="about-body">
            <p v-for="t in s.body" :key="t">{{ t }}</p>
          </div>
        </div>
        <div v-reveal class="ab-row reveal">
          <h2>{{ a.contact.h }}</h2>
          <div class="about-body">
            <p v-for="t in a.contact.body" :key="t">{{ t }}</p>
            <ul class="ab-links">
              <li v-for="l in a.contact.links" :key="l.href">
                <SmartLink class="ab-link" :href="l.href">
                  <span class="pfl mono">{{ l.label }}</span>
                  <span class="ab-link-v">{{ l.value }}</span>
                </SmartLink>
              </li>
            </ul>
            <SmartLink class="more-link" :href="a.contact.home.href">{{ a.contact.home.label }} <span class="arr" aria-hidden="true">→</span></SmartLink>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
