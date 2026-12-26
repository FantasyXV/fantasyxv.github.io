import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(new URL('../dist', import.meta.url)))
const types = {
  '.js': 'text/javascript',
  '.html': 'text/html',
  '.woff2': 'font/woff2',
  '.css': 'text/css',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.pdf': 'application/pdf',
  '.csv': 'text/csv; charset=utf-8',
  '.vcf': 'text/vcard; charset=utf-8',
  '.mp4': 'video/mp4',
  '.bib': 'text/plain; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.vtt': 'text/vtt',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
}
export function preview(port = 0) {
  const server = createServer(async (req, res) => {
    try {
      const { pathname, search } = new URL(req.url, 'http://localhost')
      if (!/^\/[\w./-]*$/.test(pathname) || pathname.includes('..') || pathname.startsWith('//')) {
        res.writeHead(400).end()
        return
      }
      if (!extname(pathname) && !pathname.endsWith('/')) {
        res.writeHead(301, { location: pathname + '/' + search }).end()
        return
      }
      const file = resolve(root, '.' + pathname + (pathname.endsWith('/') ? 'index.html' : ''))
      if (!file.startsWith(root + sep)) {
        res.writeHead(400).end()
        return
      }
      const data = await readFile(file).catch((error) => {
        if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return null
        throw error
      })
      if (data === null) {
        // Load the map on request so rebuilding dist/ also refreshes nested links.
        const html = req.headers.accept?.includes('text/html')
        const missing = html ? await readFile(resolve(root, '404.html')) : 'Page not found'
        res
          .writeHead(404, {
            'Content-Type': html ? 'text/html; charset=utf-8' : 'text/plain',
            'Cache-Control': 'no-store',
          })
          .end(missing)
        return
      }
      const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '')
      res.setHeader('Content-Type', types[extname(file)] || 'application/octet-stream')
      res.setHeader('Cache-Control', 'no-store')
      res.setHeader('Accept-Ranges', 'bytes')
      if (range) {
        const start = Number(range[1]),
          end = range[2] ? Math.min(Number(range[2]), data.length - 1) : data.length - 1
        if (start > end) {
          res.writeHead(416).end()
          return
        }
        res.writeHead(206, {
          'Content-Range': `bytes ${start}-${end}/${data.length}`,
          'Content-Length': end - start + 1,
        })
        res.end(data.subarray(start, end + 1))
      } else res.end(data)
    } catch (error) {
      console.error(error)
      res.writeHead(500).end('Preview error')
    }
  })
  return new Promise((ready, reject) => {
    server.once('error', reject)
    server.listen(port, '127.0.0.1', () =>
      ready({ url: 'http://127.0.0.1:' + server.address().port, server }),
    )
  })
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  console.log('Local preview at ' + (await preview(Number(process.env.PORT || 4377))).url)
