# takundachidanika.com

Personal site, built with Vue 3, TypeScript and Vite. Every page is pre-rendered at build time, so it opens without waiting for scripts.

## Commands

```bash
npm install        # once
npm run dev        # work on the site at http://localhost:5173
npm run build      # type-check, pre-render every page into dist/, write sitemap.xml and sw.js
npm run preview    # serve dist/ at http://127.0.0.1:8765 the way the host does
npm run indexnow   # after a deploy: tell Bing which pages exist (add -- --dry-run to only look)
```

## Where things are

- `src/content.json`: all the text. Add a project by adding an entry under `projects.items`; its page, card and menu link appear on the next build.
- `src/views/ProjectView.vue`: the one page component behind every project.
- `src/views/AboutView.vue`: the About page at `/about`. Its text is under `aboutPage` in `content.json`.
- `src/styles/site.css`: the whole look.
- `public/assets/`: images.
- `src/page-dates.json`: when each page's content last changed, used in the sitemap. The build updates it; commit it with your change.
- `scripts/`: sitemap and offline-copy generation, and the preview server.

## Hosting

Cloudflare Pages. Build command `npm run build`, output folder `dist`, `NODE_VERSION` 22.
