import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { soundIndex } from './tools/sounds.mjs'

export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'local-sfx',
      configureServer(server) {
        server.middlewares.use('/sfx/index.json', (_, res) => {
          res.setHeader('Content-Type', 'application/json')
          res.setHeader('Cache-Control', 'no-store')
          res.end(soundIndex())
        })
      },
      generateBundle() {
        this.emitFile({type: 'asset', fileName: 'sfx/index.json', source: soundIndex()})
      }
    }
  ],
  server: { host: process.env.HOST || '127.0.0.1', port: Number(process.env.PORT) || 5173 },
  build: { target: 'es2022' }
})
