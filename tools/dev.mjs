import http from 'node:http'
import fs from 'node:fs'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const run = promisify(execFile)
const port = Number(process.env.PORT || 4173)
let build
// Build on refresh. Only the compiled page is accessible over loopback.
http
  .createServer(async (req, res) => {
    if (req.method !== 'GET' || !['/', '/index.html'].includes(req.url.split('?')[0])) {
      res.writeHead(404).end()
      return
    }
    try {
      build ??= run(process.execPath, ['build.mjs']).finally(() => {
        build = null
      })
      await build
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
      fs.createReadStream('dist/index.html').pipe(res)
    } catch (e) {
      const message = e.stderr || e.message
      console.error(message)
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' }).end(message)
    }
  })
  .listen(port, '127.0.0.1', () =>
    console.log('http://127.0.0.1:' + port + '   ·   刷新页面重新构建，按 B 查看坐标'),
  )
