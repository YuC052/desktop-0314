import { build } from 'esbuild'
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const offlineDir = resolve(root, 'offline')
const outputsDir = resolve(root, 'outputs')
const publicDir = resolve(root, 'public')

mkdirSync(offlineDir, { recursive: true })
mkdirSync(outputsDir, { recursive: true })

const reactLicense = resolve(root, 'node_modules/react/LICENSE')
if (existsSync(reactLicense)) {
  copyFileSync(reactLicense, resolve(offlineDir, 'LICENSE-React.txt'))
}

const banner = '/*! desktop-0314 offline bundle · React / React DOM / Scheduler (MIT License) */'

await build({
  entryPoints: [resolve(root, 'src/main.tsx')],
  bundle: true,
  format: 'iife',
  outfile: resolve(offlineDir, 'stage.js'),
  jsx: 'automatic',
  minify: true,
  target: 'es2022',
  charset: 'utf8',
  define: {
    'process.env.NODE_ENV': '"production"'
  },
  banner: { js: banner }
})

const indexHtml = readFileSync(resolve(root, 'index.html'), 'utf8').replace(
  '<script type="module" src="./src/main.tsx"></script>',
  '<link rel="stylesheet" href="./stage.css"><script src="./stage.js"></script>'
)
writeFileSync(resolve(offlineDir, 'index.html'), indexHtml, 'utf8')

// Build standalone single-file HTML (embeds images and any custom public/sfx/* files)
const imageMime = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' }
const imagesDir = resolve(publicDir, 'images')
const embeddedImages = {}
if (existsSync(imagesDir)) {
  for (const file of readdirSync(imagesDir)) {
    const mime = imageMime[extname(file).toLowerCase()]
    if (!mime) continue
    embeddedImages[file] = `data:${mime};base64,${readFileSync(resolve(imagesDir, file)).toString('base64')}`
  }
}

const audioMime = { '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4' }
const sfxDir = resolve(publicDir, 'sfx')
const embeddedSfx = {}
if (existsSync(sfxDir)) {
  for (const file of readdirSync(sfxDir).sort()) {
    const ext = extname(file).toLowerCase()
    const mime = audioMime[ext]
    if (!mime) continue
    const key = file.slice(0, -ext.length).toLowerCase()
    if (!embeddedSfx[key]) {
      embeddedSfx[key] = `data:${mime};base64,${readFileSync(resolve(sfxDir, file)).toString('base64')}`
    }
  }
}

let js = readFileSync(resolve(offlineDir, 'stage.js'), 'utf8')
for (const file of Object.keys(embeddedImages)) {
  const ref = `window.__IMG__[${JSON.stringify(file)}]`
  js = js.replaceAll(`"./images/${file}"`, ref).replaceAll(`'./images/${file}'`, ref)
}
js = js.replaceAll('</script', '<\\/script')

const css = readFileSync(resolve(offlineDir, 'stage.css'), 'utf8').replaceAll('</style', '<\\/style')
const imgInjection = Object.keys(embeddedImages).length
  ? `<script>window.__IMG__=${JSON.stringify(embeddedImages)};</script>`
  : ''
const sfxInjection = Object.keys(embeddedSfx).length
  ? `<script>window.__EMBEDDED_SFX__=${JSON.stringify(embeddedSfx)};</script>`
  : ''

const standaloneHtml = indexHtml.replace(
  '<link rel="stylesheet" href="./stage.css"><script src="./stage.js"></script>',
  () => `<style>${css}</style>${imgInjection}${sfxInjection}<script>${js}</script>`
)

const previewPath = resolve(outputsDir, '0314-Preview.html')
const offlinePreviewPath = resolve(offlineDir, '0314-Preview.html')
writeFileSync(previewPath, standaloneHtml, 'utf8')
writeFileSync(offlinePreviewPath, standaloneHtml, 'utf8')

const jsKB = (statSync(resolve(offlineDir, 'stage.js')).size / 1024).toFixed(1)
const cssKB = (statSync(resolve(offlineDir, 'stage.css')).size / 1024).toFixed(1)
const htmlMB = (statSync(previewPath).size / (1024 * 1024)).toFixed(2)
console.log(
  `Offline bundle ready: offline/stage.js (${jsKB} KB), offline/stage.css (${cssKB} KB), outputs/0314-Preview.html & offline/0314-Preview.html (${htmlMB} MB, ${Object.keys(embeddedImages).length} images, ${Object.keys(embeddedSfx).length} custom sfx)`
)
