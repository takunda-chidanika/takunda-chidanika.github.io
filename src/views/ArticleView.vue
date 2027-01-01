<script setup lang="ts">
// The one page component behind every article: the question, a short answer,
// then the detail. /articles/<slug> shows the entry with that slug from articles.json.
import { useHead } from '@unhead/vue'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { articlePath, articles, SITE } from '@/content'
import { pageHead, sharePicture, website } from '@/lib/head'
import { longDate, words } from '@/lib/text'
import person from '@/person.json'
import NotFoundView from './NotFoundView.vue'

const route = useRoute()
const a = computed(() => articles.find(x => x.slug === route.params.slug))

useHead(() => {
  const x = a.value
  if (!x) return {}
  const url = SITE + articlePath(x)
  return {
    ...pageHead({ title: x.metaTitle, description: x.metaDescription, path: articlePath(x), type: 'article' }),
    script: [{
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          website,
          person,
          {
            '@type': 'Article',
            '@id': url + '#article',
            headline: x.question,
            description: x.metaDescription,
            abstract: x.answer,
            url,
            mainEntityOfPage: url,
            image: sharePicture.url,
            datePublished: x.published,
            dateModified: x.updated ?? x.published,
            inLanguage: 'en',
            isPartOf: { '@id': website['@id'] },
            author: { '@id': person['@id'] },
            publisher: { '@id': person['@id'] },
          },
        ],
      }),
    }],
  }
})
</script>

<template>
  <NotFoundView v-if="!a" />
  <article v-else>
    <div class="band band-dark">
      <div class="wrap">
        <section class="page-head">
          <RouterLink class="back-link mono" to="/articles"><span aria-hidden="true">←</span> Articles</RouterLink>
          <h1 v-reveal class="reveal wt" v-html="words(a.question)"></h1>
          <p v-reveal class="lede reveal">{{ a.answer }}</p>
          <p class="art-by">
            By <RouterLink to="/about" rel="author">{{ person.name }}</RouterLink> ·
            <time :datetime="a.published">{{ longDate(a.published) }}</time>
            <template v-if="a.updated"> · Updated <time :datetime="a.updated">{{ longDate(a.updated) }}</time></template>
          </p>
        </section>
      </div>
    </div>

    <div class="band band-light">
      <div class="wrap">
        <section class="ab">
          <div v-for="s in a.sections" :key="s.h" v-reveal class="ab-row reveal">
            <h2>{{ s.h }}</h2>
            <div class="about-body">
              <p v-for="t in s.body" :key="t" v-html="t"></p>
              <ul v-if="s.list" class="ab-list">
                <li v-for="t in s.list" :key="t" v-html="t"></li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  </article>
</template>
