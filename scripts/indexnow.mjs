// Tells Bing (and the other IndexNow search engines) that the pages changed.
// Run it after a deploy: npm run indexnow
// See what would be sent, without sending it: npm run indexnow -- --dry-run
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const SITE = 'https://takundachidanika.com'
const pub = join(dirname(fileURLToPath(import.meta.url)), '..', 'public')
const get = url => fetch(url, { signal: AbortSignal.timeout(15000), cache: 'no-store' })
const stop = why => { console.error(why); process.exit(1) }

// the key file is named after the key it holds; it is public by design
const file = readdirSync(pub).find(f => /^[0-9a-f]{32}\.txt$/.test(f))
if (!file) stop('No IndexNow key file in public/.')
const key = readFileSync(join(pub, file), 'utf8').trim()
const keyLocation = `${SITE}/${file}`

const map = await get(`${SITE}/sitemap.xml`)
if (!map.ok) stop(`sitemap.xml answered ${map.status}.`)
const urlList = [...(await map.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
if (!urlList.length) stop('The live sitemap lists no pages.')
console.log(urlList.join('\n'))

const live = await get(keyLocation)
const ready = live.ok && (await live.text()).trim() === key
console.log(ready ? 'Key file is live.' : `Key file is not live yet: ${keyLocation}`)

if (process.argv.includes('--dry-run')) console.log('Dry run: nothing sent.')
else if (!ready) stop('Deploy the site first, then run this again.')
else {
  const r = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(SITE).host, key, keyLocation, urlList }),
    signal: AbortSignal.timeout(15000),
  })
  // 200: accepted. 202: accepted, key still being checked.
  if (!r.ok) stop(`IndexNow answered ${r.status}: ${await r.text()}`)
  console.log(`Sent ${urlList.length} pages (${r.status}).`)
}
