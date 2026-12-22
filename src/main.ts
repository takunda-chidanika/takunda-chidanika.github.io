import { ViteSSG } from 'vite-ssg'
import App from './App.vue'
import { reveal } from './directives/reveal'
import { routes } from './routes'
import './styles/site.css'

export const createApp = ViteSSG(
  App,
  {
    routes,
    scrollBehavior(to, _from, saved) {
      if (saved) return saved
      if (to.hash) return { el: to.hash, behavior: 'smooth' }
      return { top: 0, behavior: 'instant' as ScrollBehavior }
    },
  },
  ({ app, isClient }) => {
    app.directive('reveal', reveal)
    if (!isClient) return
    import('./client/loader')
    import('./client/confetti.js')
    // offline copy of the site
    if ('serviceWorker' in navigator && import.meta.env.PROD) {
      addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
    }
  },
)
