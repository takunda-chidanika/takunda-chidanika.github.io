<script setup lang="ts">
// The frame around every page: header, full-screen menu, the page itself,
// then the contact section and footer that every page shares.
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppFooter from './components/AppFooter.vue'
import AppHeader from './components/AppHeader.vue'
import ContactSection from './components/ContactSection.vue'
import SiteMenu from './components/SiteMenu.vue'
import ZimFlag from './components/ZimFlag.vue'

const route = useRoute()
const menuOpen = ref(false)
const progress = ref(0)

const menuEl = () => document.getElementById('menu')
const menuBtn = () => document.querySelector<HTMLElement>('.menu-btn')

// scroll progress line along the top
function onScroll() {
  const h = document.documentElement.scrollHeight - window.innerHeight
  progress.value = h > 0 ? (window.scrollY / h) * 100 : 0
}

watch(menuOpen, async open => {
  document.documentElement.classList.toggle('menu-open', open)
  await nextTick()
  const menu = menuEl()
  if (open) menu?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true })
  else if (menu?.contains(document.activeElement)) menuBtn()?.focus()
})
watch(() => route.fullPath, () => { menuOpen.value = false; nextTick(onScroll) })

function onKey(e: KeyboardEvent) {
  if (!menuOpen.value) return
  const btn = menuBtn(), menu = menuEl()
  if (!btn || !menu) return
  if (e.key === 'Escape') { menuOpen.value = false; btn.focus(); return }
  if (e.key !== 'Tab') return
  // keep the keyboard inside the open menu (button + its links)
  const stops = [btn, ...menu.querySelectorAll<HTMLElement>('a')]
  const i = stops.indexOf(document.activeElement as HTMLElement)
  const next = e.shiftKey ? (i <= 0 ? stops.length - 1 : i - 1) : i === stops.length - 1 ? 0 : i + 1
  e.preventDefault()
  stops[next].focus()
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('keydown', onKey)
  onScroll()
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  document.removeEventListener('keydown', onKey)
})
</script>

<template>
  <a class="skip-link" href="#top">Skip to content</a>
  <div id="progress" :style="{ width: progress + '%' }"></div>

  <AppHeader :menu-open="menuOpen" @toggle="menuOpen = !menuOpen" />
  <SiteMenu :open="menuOpen" @close="menuOpen = false" />

  <main id="top">
    <RouterView :key="route.path" />
    <ContactSection />
    <AppFooter />
  </main>

  <ZimFlag />
</template>
