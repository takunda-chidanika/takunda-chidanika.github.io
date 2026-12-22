<script setup lang="ts">
// Any address the site does not know. One exception: when the offline copy of
// the site answers with the saved "You're offline" page, keep showing that page
// instead of replacing it with "page not found".
import { useHead } from '@unhead/vue'
import { servedOffline } from '@/lib/offline'
import OfflineView from './OfflineView.vue'

// only true for the page the visitor landed on; later in-site moves are real misses
const offline = servedOffline && typeof history !== 'undefined' && history.state?.back == null
if (!offline) useHead({ title: 'Page not found - Takunda Chidanika', meta: [{ name: 'robots', content: 'noindex' }] })
</script>

<template>
  <OfflineView v-if="offline" />
  <div v-else class="band band-dark hero-band">
    <div class="wrap">
      <section class="nf">
        <div class="kicker">404 · page not found</div>
        <h1>This page doesn't exist.</h1>
        <p>The link may be old or mistyped. Everything on this site is one click from the home page.</p>
        <RouterLink class="btn btn-light" to="/">Back to the home page <span class="arr" aria-hidden="true">→</span></RouterLink>
      </section>
    </div>
  </div>
</template>
