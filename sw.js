// Saves a copy of the site so pages still open when the network is down.
// Written by build.js from sw.template.js - edit the template, not sw.js.
const VERSION = '33cedbd597';
const CACHE = 'site-' + VERSION;
const PAGES = ["index.html","project-school-management-system.html","project-loan-management-system.html","project-ai-customer-support.html","offline.html"];
const FILES = ["assets/site.css","assets/celebrate.js","assets/takunda.jpg","assets/projects/ai-customer-support/c4-context.gif","assets/projects/ai-customer-support/dashboard.webp","assets/projects/ai-customer-support/knowledge-base.webp","assets/projects/ai-customer-support/ticket.webp"];
const FONTS = 'https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&family=Tomorrow:wght@500;600&family=JetBrains+Mono:wght@400;500&family=Patrick+Hand&display=swap';

// A response that followed a redirect cannot answer a page navigation, so copy it.
const clean = async r => r.redirected ? new Response(await r.blob(), { status: r.status, statusText: r.statusText, headers: r.headers }) : r;
const noExt = p => p.replace(/\.html$/, '');

async function saveSite() {
  const cache = await caches.open(CACHE);
  await Promise.all(PAGES.map(async p => {
    const r = await clean(await fetch(p, { cache: 'reload' }));
    if (!r.ok) throw new Error(p + ' ' + r.status);
    await cache.put(p, r.clone());
    await cache.put(noExt(p), r.clone());
    if (p === 'index.html') await cache.put('./', r);
  }));
  // images, styles and fonts: best effort, a missing one must not block the rest
  await Promise.allSettled(FILES.map(async f => {
    const r = await fetch(f, { cache: 'reload' });
    if (r.ok) await cache.put(f, r);
  }));
  try {
    const css = await fetch(FONTS);
    if (css.ok) {
      await cache.put(FONTS, css.clone());
      const urls = [...(await css.text()).matchAll(/url\((https:[^)]+)\)/g)].map(m => m[1]);
      await Promise.allSettled(urls.map(async u => { const r = await fetch(u); if (r.ok) await cache.put(u, r); }));
    }
  } catch (e) {}
}

self.addEventListener('install', e => e.waitUntil(saveSite().then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));

async function page(req) {
  const cache = await caches.open(CACHE);
  try {
    const r = await clean(await fetch(req));
    if (r.ok) cache.put(req, r.clone());
    return r;
  } catch (e) {
    const path = new URL(req.url).pathname;
    return (await cache.match(req, { ignoreSearch: true }))
      || (await cache.match(noExt(path), { ignoreSearch: true }))
      || (await cache.match(path + '.html', { ignoreSearch: true }))
      || (path.endsWith('/') && await cache.match('./'))
      || (await cache.match('offline.html'));
  }
}

async function asset(req, fontHost) {
  const cache = await caches.open(CACHE);
  const hit = () => cache.match(req, { ignoreSearch: !fontHost });
  const fresh = () => fetch(req).then(r => { if (r.ok) cache.put(req, r.clone()); return r; });
  // styles and scripts: newest first, so a change shows on the very next visit
  if (/\.(css|js)$/.test(new URL(req.url).pathname)) {
    try { return await fresh(); } catch (e) { const h = await hit(); if (h) return h; throw e; }
  }
  // images and fonts: saved copy first, refreshed quietly
  const h = await hit();
  if (h) { fresh().catch(() => {}); return h; }
  return fresh();
}

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  const fontHost = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !fontHost) return;
  if (url.pathname === '/sw.js') return;
  e.respondWith(req.mode === 'navigate' ? page(req) : asset(req, fontHost));
});
