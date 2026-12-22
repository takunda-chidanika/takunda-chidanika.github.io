// Serves dist/ the way Cloudflare Pages does: /project-x opens project-x.html,
// *.html redirects to the clean address, and unknown addresses get 404.html.
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { dirname, extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist')
const port = Number(process.env.PORT || 8765)
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif',
  '.xml': 'application/xml', '.txt': 'text/plain',
}
const isFile = p => existsSync(p) && statSync(p).isFile()

createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname))
  if (path.endsWith('.html') && path !== '/404.html') {
    res.writeHead(308, { Location: path === '/index.html' ? '/' : path.slice(0, -5) })
    return res.end()
  }
  let file = join(dist, path === '/' ? 'index.html' : path)
  let status = 200
  if (!isFile(file)) file = join(dist, path + '.html')
  if (!isFile(file)) { file = join(dist, '404.html'); status = 404 }
  res.writeHead(status, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' })
  createReadStream(file).pipe(res)
}).listen(port, '127.0.0.1', () => console.log(`Preview at http://127.0.0.1:${port}`))
