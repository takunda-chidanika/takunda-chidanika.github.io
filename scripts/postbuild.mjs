// Runs after the Vue build. Writes the files that depend on what was built:
//   sitemap.xml  - the pages search engines should list
//   sw.js        - the offline copy, filled in with the built files and a version
// and keeps src/page-dates.json, the day each page's content last changed.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const SITE = 'https://takundachidanika.com/'

// sitemap: the landing page, the About page, every project and, once there are any, the articles
const today = new Date().toISOString().slice(0, 10)
const data = name => JSON.parse(readFileSync(join(root, 'src', name), 'utf8'))
const articles = data('articles.json').map(a => ({ path: `articles/${a.slug}`, date: a.updated ?? a.published }))

// A page keeps its date until its own title, description, words or pictures change.
// Commit page-dates.json with the change, so the build server uses the same dates.
const known = data('page-dates.json')
const dates = {}
const dated = path => {
  const html = readFileSync(join(dist, `${path || 'index'}.html`), 'utf8')
  const own = html.slice(html.indexOf('<main'), html.indexOf('id="contact"')) // without the shared contact section and footer
  const head = html.match(/<title>.*?<\/title>|<meta name="description"[^>]*>/gs) ?? []
  const pictures = own.match(/\b(?:src|alt)="[^"]*"/g) ?? []
  const words = own.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
  const hash = createHash('sha1').update([...head, ...pictures, words].join('\n')).digest('hex').slice(0, 10)
  const date = known['/' + path]?.hash === hash ? known['/' + path].date : today
  dates['/' + path] = { date, hash }
  return { path, date }
}
const listed = [
  ...['', 'about', ...data('content.json').projects.items.map(p => `project-${p.slug}`)].map(dated),
  ...(articles.length ? [{ path: 'articles', date: articles.map(a => a.date).sort().at(-1) }, ...articles] : []),
]
writeFileSync(join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  listed.map(p => `  <url>\n    <loc>${SITE}${p.path}</loc>\n    <lastmod>${p.date}</lastmod>\n  </url>\n`).join('') +
  `</urlset>\n`)

writeFileSync(join(root, 'src/page-dates.json'), JSON.stringify(dates, null, 2) + '\n')

const walk = dir => readdirSync(join(dist, dir), { withFileTypes: true })
  .flatMap(e => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]))

const pages = readdirSync(dist).filter(f => f.endsWith('.html') && f !== '404.html')
  .concat(articles.map(a => `${a.path}.html`))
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
