<script setup lang="ts">
// The list of articles, newest first. Only reachable once articles.json has an entry.
import { useHead } from '@unhead/vue'
import { articlePath, articles } from '@/content'
import { pageHead } from '@/lib/head'
import { longDate, words } from '@/lib/text'

const list = [...articles].sort((x, y) => y.published.localeCompare(x.published))

useHead(pageHead({
  title: 'Articles - Takunda Chidanika',
  description: 'Questions about software and AI engineering, answered by Takunda Chidanika, a software and AI engineer in Harare, Zimbabwe.',
  path: '/articles',
}))
</script>

<template>
  <div class="band band-dark">
    <div class="wrap">
      <section class="page-head">
        <RouterLink class="back-link mono" to="/"><span aria-hidden="true">←</span> Home</RouterLink>
        <h1 v-reveal class="reveal wt" v-html="words('Articles')"></h1>
      </section>
    </div>
  </div>

  <div class="band band-light">
    <div class="wrap">
      <section class="ab">
        <div v-for="a in list" :key="a.slug" class="art-item">
          <time class="pfl mono" :datetime="a.published">{{ longDate(a.published) }}</time>
          <h2><RouterLink :to="articlePath(a)">{{ a.question }}</RouterLink></h2>
          <p>{{ a.answer }}</p>
        </div>
      </section>
    </div>
  </div>
</template>
