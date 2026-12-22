<script setup lang="ts">
// Shown by the offline copy of the site when a page was never saved on this device.
import { useHead } from '@unhead/vue'

useHead({ title: "You're offline - Takunda Chidanika", meta: [{ name: 'robots', content: 'noindex' }] })
const retry = () => location.reload()
</script>

<template>
  <div class="band band-dark hero-band" data-offline>
    <div class="wrap">
      <section class="nf">
        <div class="kicker">No connection</div>
        <h1>You're offline.</h1>
        <p>This page hasn't been saved on your device yet. Check your connection and try again, or go back to the home page.</p>
        <button class="btn btn-light" type="button" @click="retry">Try again</button>
        <RouterLink class="pill pill-on-dark" to="/" style="margin-left:10px">Home page</RouterLink>
      </section>
    </div>
  </div>
</template>
