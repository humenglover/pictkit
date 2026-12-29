// Serve the static export on localhost with the same extensionless page URLs as production.
import http from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { dirname, extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../dist')
const port = Number(process.env.PORT || 3196)
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.woff2': 'font/woff2',
}
if (!existsSync(resolve(root, 'index.html'))) throw Error('Build the static export with npm run build first.')
http
  .createServer((req, res) => {
    try {
      const name =
        decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/\/+$/, '') || '/index.html'
      const file = resolve(root, '.' + name)
      if (!file.startsWith(root + sep) || name.includes(':')) throw Error()
      const path = existsSync(file + '.html') ? file + '.html' : file
      if (!statSync(path).isFile()) throw Error()
      res.writeHead(200, {
        'Content-Type': types[extname(path)] || 'application/octet-stream',
        'Cache-Control': 'no-store',
      })
      createReadStream(path)
        .on('error', () => res.destroy())
        .pipe(res)
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
      createReadStream(resolve(root, '404.html'))
        .on('error', () => res.end())
        .pipe(res)
    }
  })
  .listen(port, '127.0.0.1', () => console.log(`PictKit at http://127.0.0.1:${port}/zh`))
