// Loading screen: shown on the first page of a visit (the class is set by the
// small script in index.html). Lift it once the page and fonts are ready,
// after 0.5s at least and 2.5s at most.
const root = document.documentElement

if (root.classList.contains('loading')) {
  try { sessionStorage.setItem('tc-seen', '1') } catch { /* storage blocked */ }
  let done = false
  const lift = () => {
    if (done) return
    done = true
    setTimeout(() => {
      root.classList.add('loaded')
      setTimeout(() => root.classList.remove('loading', 'loaded'), 650)
    }, Math.max(0, 500 - performance.now()))
  }
  const fonts = document.fonts?.ready ?? Promise.resolve()
  const loaded = new Promise<void>(r => (document.readyState === 'complete' ? r() : addEventListener('load', () => r())))
  Promise.all([fonts, loaded]).then(lift)
  setTimeout(lift, 2500)
}

export {}
