// Runs after the Vue build. Writes the two files that depend on what was built:
//   sitemap.xml  - the pages search engines should list
//   sw.js        - the offline copy, filled in with the built files and a version
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const SITE = 'https://takundachidanika.com/'

// sitemap: the landing page, the About page and every project
const today = new Date().toISOString().slice(0, 10)
const { projects } = JSON.parse(readFileSync(join(root, 'src/content.json'), 'utf8'))
const listed = ['', 'about', ...projects.items.map(p => `project-${p.slug}`)]
writeFileSync(join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  listed.map(p => `  <url>\n    <loc>${SITE}${p}</loc>\n    <lastmod>${today}</lastmod>\n  </url>\n`).join('') +
  `</urlset>\n`)

const walk = dir => readdirSync(join(dist, dir), { withFileTypes: true })
  .flatMap(e => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]))

const pages = readdirSync(dist).filter(f => f.endsWith('.html') && f !== '404.html')
const files = walk('assets').filter(f => !f.endsWith('og.jpg'))
const fonts = (readFileSync(join(dist, 'index.html'), 'utf8').match(/href="(https:\/\/fonts\.googleapis\.com\/css2[^"]+)"/) || [])[1]
  .replace(/&amp;/g, '&')

const version = createHash('sha1')
  .update(Buffer.concat([...pages, ...files].map(f => readFileSync(join(dist, f)))))
  .digest('hex').slice(0, 10)

writeFileSync(join(dist, 'sw.js'), readFileSync(join(root, 'scripts/sw.template.js'), 'utf8')
  .replace('%%VERSION%%', version)
  .replace('%%PAGES%%', JSON.stringify(pages))
  .replace('%%FILES%%', JSON.stringify(files))
  .replace('%%FONTS%%', fonts))

console.log(`sitemap.xml written. sw.js written (version ${version}, ${pages.length} pages, ${files.length} files).`)
