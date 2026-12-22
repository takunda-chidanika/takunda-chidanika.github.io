/** True when the visitor has asked the system for less motion. Always false while pre-rendering. */
export const prefersCalm = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** `?preview` in the address shows everything at once, with no entrance animation. */
export const isPreview = () => typeof location !== 'undefined' && location.search.includes('preview')
