import { createServer as http } from 'node:http'
import { readFileSync } from 'node:fs'
import { extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { soundIndex } from './sounds.mjs'

let vite
try { vite = import.meta.resolve('vite') } catch { /* First run without node_modules. */ }
if (vite) {
  const {createServer} = await import(vite)
  const server = await createServer()
  await server.listen()
  server.printUrls()
} else {
  const root = new URL('../', import.meta.url)
  const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp',
    '.wav':'audio/wav','.mp3':'audio/mpeg','.ogg':'audio/ogg','.m4a':'audio/mp4'}
  const server = http((req,res) => {
    const path = req.url.split('?')[0]
    res.setHeader('Cache-Control','no-store')
    if (path === '/sfx/index.json') {
      res.setHeader('Content-Type','application/json')
      return res.end(soundIndex())
    }
    let file
    if (path === '/' || path === '/index.html') file = 'offline/index.html'
    if (/^\/stage\.(js|css)$/.test(path)) file = 'offline' + path
    if (/^\/(images|sfx)\/[a-z0-9_-]+\.(png|jpg|jpeg|webp|mp3|m4a|wav|ogg)$/i.test(path)) file = 'public' + path
    try {
      if (!file) throw Error('missing')
      const value = readFileSync(fileURLToPath(new URL(file, root)))
      res.writeHead(200,{'Content-Type':types[extname(file)]})
      res.end(value)
    } catch {
      res.writeHead(404)
      res.end('Not found')
    }
  })
  let port = 5173
  server.on('error',err => {
    if (err.code === 'EADDRINUSE' && port < 5190) server.listen(++port,'127.0.0.1')
    else throw err
  })
  server.on('listening',()=>console.log('离线预览 · 已编译版本  http://127.0.0.1:'+port+'/  安装依赖后自动使用 Vite'))
  server.listen(port,'127.0.0.1')
}
