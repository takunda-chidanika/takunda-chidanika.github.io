import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import articles from './src/articles.json' with { type: 'json' }
import content from './src/content.json' with { type: 'json' }

// Every page that gets its own pre-rendered file: the landing page, the About
// page, one per project, the articles (once there are any), the offline page and
// the "page not found" page.
const articlePages = (articles as { slug: string }[]).map(a => `/articles/${a.slug}`)
const pages = ['/', '/about', ...content.projects.items.map(p => `/project-${p.slug}`), ...(articlePages.length ? ['/articles', ...articlePages] : []), '/offline', '/404']

export default defineConfig({
  plugins: [vue()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  ssgOptions: {
    formatting: 'none',
    includedRoutes: () => pages,
  },
})
