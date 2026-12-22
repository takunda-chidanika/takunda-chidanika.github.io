import type { ObjectDirective } from 'vue'
import { isPreview } from '@/lib/motion'

// Elements with v-reveal fade or slide in the first time they scroll into view.
// The hidden state lives in the stylesheet (html.pre .reveal:not(.in)); this only
// adds the "in" class at the right moment and tells the component it happened.
let observer: IntersectionObserver | null = null

const show = (el: Element) => {
  if (el.classList.contains('in')) return
  el.classList.add('in')
  el.dispatchEvent(new CustomEvent('revealed'))
}

const inView = (el: Element) => {
  const r = el.getBoundingClientRect()
  return r.top < window.innerHeight * 0.94 && r.bottom > 0
}

function watch(el: Element) {
  if (!('IntersectionObserver' in window)) return show(el)
  observer ??= new IntersectionObserver(
    entries => entries.forEach(e => {
      if (!e.isIntersecting) return
      show(e.target)
      observer!.unobserve(e.target)
    }),
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
  )
  observer.observe(el)
}

export const reveal: ObjectDirective<HTMLElement> = {
  mounted(el) {
    if (isPreview()) {
      el.style.transition = 'none'
      return show(el)
    }
    if (inView(el)) requestAnimationFrame(() => show(el))
    else watch(el)
  },
  unmounted(el) {
    observer?.unobserve(el)
  },
  // nothing to add while pre-rendering
  getSSRProps: () => ({}),
}
