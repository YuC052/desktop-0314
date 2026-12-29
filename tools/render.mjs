import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ffmpegStatic from 'ffmpeg-static'

const root = fileURLToPath(new URL('..', import.meta.url))

function printHelp() {
  console.log(`
desktop-0314 一键导出高清 MP4 成片渲染器 (Headless Chrome + OfflineAudioContext + FFmpeg)

用法:
  npm run render -- [选项]

选项:
  --ep=<spec>          导出集数，支持单集(ep01 / s5e04)、多集逗号分隔、范围(ep17-ep20)、按季(s1..s5)或 all（默认: ep01）
  --aspect=<ratio>     画幅: 4:3（复古 1440×1080，默认）| 16:9（横屏 1920×1080）| 9:16（竖屏 1080×1920）| both | all
  --fps=<30|60>        帧率（默认: 30；60 为超流畅 60fps 母带）
  --crf=<0..30>        H.264 质量因子，越小越清晰（默认: 16；--lossless 时默认 12）
  --scale=<0.25..1>    分辨率缩放（默认: 1，即原生 1440×1080 / 1920×1080 / 1080×1920；0.5 为快速草稿）
  --lossless           使用无损 PNG 逐帧管道（更锐利但耗时约 3x，默认高速 JPEG q96 管道）
  --duration=<sec>     仅渲染前 N 秒（用于快速试看/自动化测试，默认渲染完整 60 秒）
  --out=<dir>          输出目录（默认: outputs/videos）
  --help               显示此帮助信息

示例:
  npm run render -- --ep=ep20 --aspect=4:3
  npm run render -- --ep=s5 --aspect=4:3 --fps=30
  npm run render -- --ep=all --aspect=9:16 --fps=30
  npm run render -- --ep=s3e04 --aspect=16:9 --fps=60 --lossless
  npm run render -- --ep=ep05,ep09 --aspect=all --scale=0.5 --duration=10
`.trim())
}

export function resolveEpisodeSpecs(rawEp, catalog) {
  const tokens = String(rawEp || '')
    .split(',')
    .map(s => s.trim().toLowerCase())
    .filter(Boolean)
  if (!tokens.length) throw new Error('至少需要指定一个集数 (--ep=ep01)')

  const lookup = new Map()
  for (const ep of catalog) {
    lookup.set(ep.id.toLowerCase(), ep.id)
    lookup.set(ep.code.toLowerCase(), ep.id)
    for (const alias of ep.aliases ?? []) lookup.set(alias.toLowerCase(), ep.id)
  }

  const resolved = []
  const seen = new Set()
  const add = id => {
    if (!seen.has(id)) {
      seen.add(id)
      resolved.push(id)
    }
  }

  const validSeasons = [...new Set(catalog.map(e => `s${e.season}`))].join(', ')
  const validIds = catalog.map(e => e.id).join(', ')

  for (const token of tokens) {
    if (token === 'all') {
      for (const ep of catalog) add(ep.id)
      continue
    }
    const seasonMatch = /^s(\d+)$/i.exec(token)
    if (seasonMatch) {
      const seasonNum = Number(seasonMatch[1])
      const matches = catalog.filter(ep => ep.season === seasonNum)
      if (!matches.length) {
        throw new Error(`未找到第 ${seasonNum} 季剧集 (--ep=${token})；当前可用季: ${validSeasons}`)
      }
      for (const ep of matches) add(ep.id)
      continue
    }
    const rangeMatch = /^([a-z0-9]+)(?:-|\.\.)([a-z0-9]+)$/i.exec(token)
    if (rangeMatch && lookup.has(rangeMatch[1]) && lookup.has(rangeMatch[2])) {
      const startIdx = catalog.findIndex(e => e.id === lookup.get(rangeMatch[1]))
      const endIdx = catalog.findIndex(e => e.id === lookup.get(rangeMatch[2]))
      if (startIdx >= 0 && endIdx >= 0 && startIdx <= endIdx) {
        for (let i = startIdx; i <= endIdx; i++) add(catalog[i].id)
        continue
      }
    }
    const hit = lookup.get(token)
    if (!hit) {
      throw new Error(`未知剧集标识: "${token}"；支持 all、${validSeasons} 或 ${validIds}`)
    }
    add(hit)
  }

  return resolved
}

export function resolveAspectList(rawAspect) {
  const val = String(rawAspect || '4:3').trim().toLowerCase()
  if (val === 'all') return ['4:3', '16:9', '9:16']
  if (val === 'both') return ['9:16', '16:9']
  const list = val.split(',').map(s => s.trim()).filter(Boolean)
  if (!list.length) return ['4:3']
  const normalized = []
  for (const item of list) {
    const mapped = item === 'classic' ? '4:3' : item === 'wide' ? '16:9' : item === 'tall' ? '9:16' : item
    if (mapped !== '4:3' && mapped !== '16:9' && mapped !== '9:16') {
      throw new Error(`无效画幅 --aspect=${item}，支持 4:3 / 16:9 / 9:16 / both / all`)
    }
    if (!normalized.includes(mapped)) normalized.push(mapped)
  }
  return normalized
}

function parseArgs(argv) {
  const opts = {
    ep: 'ep01',
    aspect: '4:3',
    fps: 30,
    crf: null,
    scale: 1,
    lossless: false,
    duration: null,
    out: 'outputs/videos',
    help: false
  }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--help' || arg === '-h') {
      opts.help = true
    } else if (arg === '--lossless') {
      opts.lossless = true
    } else if (arg.startsWith('--')) {
      const eq = arg.indexOf('=')
      const key = eq >= 0 ? arg.slice(2, eq) : arg.slice(2)
      const val = eq >= 0 ? arg.slice(eq + 1) : argv[++i]
      if (key === 'ep') opts.ep = val
      else if (key === 'aspect') opts.aspect = val
      else if (key === 'fps') opts.fps = Number(val)
      else if (key === 'crf') opts.crf = Number(val)
      else if (key === 'scale') opts.scale = Number(val)
      else if (key === 'duration') opts.duration = Number(val)
      else if (key === 'out') opts.out = val
      else throw new Error(`未知参数: --${key}（运行 --help 查看用法）`)
    }
  }
  if (!Number.isFinite(opts.fps) || opts.fps < 1 || opts.fps > 120) {
    throw new Error(`无效帧率 --fps=${opts.fps}，需在 1..120 之间`)
  }
  if (!Number.isFinite(opts.scale) || opts.scale < 0.25 || opts.scale > 1) {
    throw new Error(`无效缩放 --scale=${opts.scale}，需在 0.25..1 之间`)
  }
  if (opts.crf === null) opts.crf = opts.lossless ? 12 : 16
  if (!Number.isFinite(opts.crf) || opts.crf < 0 || opts.crf > 51) {
    throw new Error(`无效画质参数 --crf=${opts.crf}`)
  }
  if (opts.duration !== null && (!Number.isFinite(opts.duration) || opts.duration <= 0)) {
    throw new Error(`无效时长 --duration=${opts.duration}`)
  }
  const epTokens = opts.ep.split(',').map(s => s.trim()).filter(Boolean)
  if (!epTokens.length) throw new Error('至少需要指定一个集数 (--ep=ep01)')
  const aspectList = resolveAspectList(opts.aspect)
  return { ...opts, aspectList }
}

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  ].filter(Boolean)
  for (const p of candidates) {
    if (existsSync(p)) return p
  }
  throw new Error('未找到 Chrome/Chromium/Edge，可通过环境变量 CHROME_PATH 指定')
}

function findFfmpeg() {
  if (process.env.FFMPEG_PATH && existsSync(process.env.FFMPEG_PATH)) return process.env.FFMPEG_PATH
  if (ffmpegStatic && existsSync(ffmpegStatic)) return ffmpegStatic
  return 'ffmpeg'
}

function findFreePort() {
  return new Promise((resolvePort, rejectPort) => {
    const srv = createServer()
    srv.unref()
    srv.on('error', rejectPort)
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address()
      const port = typeof addr === 'object' && addr ? addr.port : 5197
      srv.close(() => resolvePort(port))
    })
  })
}

async function waitForServer(url, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url)
      if (res.ok) return
    } catch {
      /* retry */
    }
    await new Promise(r => setTimeout(r, 180))
  }
  throw new Error(`开发服务器未在 ${timeoutMs}ms 内响应: ${url}`)
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl)
    this.id = 0
    this.pending = new Map()
    this.events = new Map()
    this.ready = new Promise((resolveReady, rejectReady) => {
      this.ws.addEventListener('open', resolveReady)
      this.ws.addEventListener('error', rejectReady)
    })
    this.ws.addEventListener('message', ev => {
      const msg = JSON.parse(String(ev.data))
      if (msg.id) {
        const entry = this.pending.get(msg.id)
        if (!entry) return
        this.pending.delete(msg.id)
        if (msg.error) entry.reject(new Error(msg.error.message))
        else entry.resolve(msg.result)
      } else if (msg.method) {
        const list = this.events.get(msg.method)
        if (list) for (const fn of list) fn(msg.params)
      }
    })
  }
  on(method, fn) {
    if (!this.events.has(method)) this.events.set(method, [])
    this.events.get(method).push(fn)
  }
  once(method, fn) {
    const wrapped = params => {
      const list = this.events.get(method)
      if (list) this.events.set(method, list.filter(f => f !== wrapped))
      fn(params)
    }
    this.on(method, wrapped)
  }
  send(method, params = {}) {
    const id = ++this.id
    return new Promise((resolveSend, rejectSend) => {
      this.pending.set(id, { resolve: resolveSend, reject: rejectSend })
      this.ws.send(JSON.stringify({ id, method, params }))
    })
  }
  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true
    })
    if (res.exceptionDetails) {
      throw new Error(`Page eval error: ${res.exceptionDetails.text} ${res.exceptionDetails.exception?.description || ''}`)
    }
    return res.result?.value
  }
  close() {
    this.ws.close()
  }
}

async function launchChrome(browserPath) {
  const proc = spawn(
    browserPath,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--autoplay-policy=no-user-gesture-required',
      '--remote-debugging-port=0',
      'about:blank'
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] }
  )
  const wsUrl = await new Promise((resolveWs, rejectWs) => {
    let stderr = ''
    const timer = setTimeout(() => rejectWs(new Error(`Chrome 启动超时:\n${stderr}`)), 15000)
    proc.stderr.on('data', chunk => {
      stderr += chunk.toString()
      const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/)
      if (m) {
        clearTimeout(timer)
        resolveWs(m[1])
      }
    })
    proc.on('exit', code => {
      clearTimeout(timer)
      rejectWs(new Error(`Chrome 异常退出 (${code}):\n${stderr}`))
    })
  })
  const portMatch = wsUrl.match(/:(\d+)\//)
  const targets = await (await fetch(`http://127.0.0.1:${portMatch[1]}/json/list`)).json()
  const pageTarget = targets.find(t => t.type === 'page')
  if (!pageTarget?.webSocketDebuggerUrl) throw new Error('未找到可用页面调试目标')
  return { proc, pageWsUrl: pageTarget.webSocketDebuggerUrl }
}

function writeWithBackpressure(stream, buffer) {
  return new Promise((resolveWrite, rejectWrite) => {
    const ok = stream.write(buffer, err => {
      if (err) rejectWrite(err)
    })
    if (ok) resolveWrite()
    else stream.once('drain', resolveWrite)
  })
}

function runFfmpeg(ffmpegPath, args) {
  return new Promise((resolveRun, rejectRun) => {
    const proc = spawn(ffmpegPath, args, { stdio: ['ignore', 'pipe', 'pipe'] })
    let stderr = ''
    proc.stderr.on('data', chunk => {
      stderr += chunk.toString()
    })
    proc.on('error', rejectRun)
    proc.on('close', code => {
      if (code === 0) resolveRun(stderr)
      else rejectRun(new Error(`ffmpeg 退出码 ${code}:\n${stderr.slice(-1500)}`))
    })
  })
}

const even = n => Math.max(2, Math.round(n / 2) * 2)

async function renderOne({ client, baseUrl, ffmpegPath, ep, aspect, fps, crf, scale, lossless, duration, outDir }) {
  const startedAt = Date.now()
  const url = `${baseUrl}?ep=${encodeURIComponent(ep)}&aspect=${encodeURIComponent(aspect)}&clean&capture`
  const loaded = new Promise(resolveLoad => client.once('Page.loadEventFired', resolveLoad))
  await client.send('Page.navigate', { url })
  await loaded

  // Wait for __RENDER_STAGE__, images, and web fonts
  const meta = await client.eval(`(async () => {
    for (let i = 0; i < 100 && !window.__RENDER_STAGE__; i++) await new Promise(r => setTimeout(r, 40));
    if (!window.__RENDER_STAGE__) throw new Error('__RENDER_STAGE__ 未初始化');
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    await Promise.all([...document.querySelectorAll('img')].map(img => img.complete ? null : new Promise(r => { img.onload = img.onerror = r; })));
    const st = window.__RENDER_STAGE__;
    return { duration: st.duration, width: st.width, height: st.height, episode: st.episode };
  })()`)

  const width = even(meta.width * scale)
  const height = even(meta.height * scale)
  await client.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false
  })

  const renderMs = duration !== null ? Math.min(meta.duration, Math.round(duration * 1000)) : meta.duration
  const totalFrames = Math.max(1, Math.round((renderMs / 1000) * fps))
  const aspectSlug = aspect.replace(':', 'x')
  const baseName = `${meta.episode.id}-${aspectSlug}-${fps}fps${scale < 1 ? `-${width}x${height}` : ''}`
  const finalPath = resolve(outDir, `${baseName}.mp4`)
  const tmpVideo = resolve(outDir, `.${baseName}.video.tmp.mp4`)
  const tmpWav = resolve(outDir, `.${baseName}.audio.tmp.wav`)
  mkdirSync(outDir, { recursive: true })

  const imgFormat = lossless ? 'png' : 'jpeg'
  const vcodecIn = lossless ? 'png' : 'mjpeg'
  console.log(
    `[RENDER] ${meta.episode.code}「${meta.episode.title}」| ${aspect} (${width}×${height}) | ${fps}fps | ${(renderMs / 1000).toFixed(1)}s (${totalFrames} 帧) | ${lossless ? 'PNG 无损管道' : 'JPEG q96 高速管道'}`
  )

  const encProc = spawn(
    ffmpegPath,
    [
      '-y',
      '-loglevel', 'error',
      '-f', 'image2pipe',
      '-vcodec', vcodecIn,
      '-framerate', String(fps),
      '-i', 'pipe:0',
      '-vf', 'scale=out_color_matrix=bt709',
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      '-colorspace', 'bt709',
      '-color_primaries', 'bt709',
      '-color_trc', 'bt709',
      '-crf', String(crf),
      '-preset', 'medium',
      '-an',
      tmpVideo
    ],
    { stdio: ['pipe', 'ignore', 'pipe'] }
  )
  let encStderr = ''
  encProc.stderr.on('data', chunk => {
    encStderr += chunk.toString()
  })
  const encDone = new Promise((resolveEnc, rejectEnc) => {
    encProc.on('error', rejectEnc)
    encProc.on('close', code => {
      if (code === 0) resolveEnc()
      else rejectEnc(new Error(`ffmpeg 视频编码失败 (${code}):\n${encStderr}`))
    })
  })

  try {
    const startSnap = await client.eval(`window.__RENDER_STAGE__.start()`)
    if (startSnap.fault) throw new Error(`首帧演出异常: ${startSnap.fault}`)

    let prevVirtualMs = 0
    let lastPercent = -1
    const shotParams = lossless ? { format: 'png' } : { format: 'jpeg', quality: 96 }

    for (let f = 0; f < totalFrames; f++) {
      if (f > 0) {
        const targetMs = f === totalFrames - 1 ? renderMs : (f * 1000) / fps
        const deltaMs = targetMs - prevVirtualMs
        prevVirtualMs = targetMs
        const forceFlush = f === totalFrames - 1
        const stepSnap = await client.eval(`window.__RENDER_STAGE__.step(${deltaMs}, ${forceFlush})`)
        if (stepSnap.fault) throw new Error(`第 ${f} 帧 (${Math.round(targetMs)}ms) 演出报错: ${stepSnap.fault}`)
      }
      const { data } = await client.send('Page.captureScreenshot', shotParams)
      await writeWithBackpressure(encProc.stdin, Buffer.from(data, 'base64'))

      const pct = Math.floor(((f + 1) / totalFrames) * 10) * 10
      if (pct >= 10 && pct !== lastPercent) {
        lastPercent = pct
        const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1)
        console.log(`  [${meta.episode.code} ${aspect}] ${pct}% (${f + 1}/${totalFrames} 帧, 已耗时 ${elapsedSec}s)`)
      }
    }

    encProc.stdin.end()
    await encDone

    // Offline sample-accurate audio export via Browser OfflineAudioContext (supports custom public/sfx/*)
    const audioMeta = await client.eval(`window.__RENDER_STAGE__.exportAudio(${renderMs})`)
    const chunkSize = 1_000_000
    const b64Parts = []
    for (let off = 0; off < audioMeta.length; off += chunkSize) {
      b64Parts.push(await client.eval(`window.__RENDER_STAGE__.readAudioChunk(${off}, ${chunkSize})`))
    }
    await client.eval(`window.__RENDER_STAGE__.clearAudioBuffer()`)
    writeFileSync(tmpWav, Buffer.from(b64Parts.join(''), 'base64'))

    // Mux H.264 video + 192kbps AAC stereo audio with +faststart for Douyin / Bilibili web streaming
    await runFfmpeg(ffmpegPath, [
      '-y',
      '-loglevel', 'error',
      '-i', tmpVideo,
      '-i', tmpWav,
      '-c:v', 'copy',
      '-c:a', 'aac',
      '-b:a', '192k',
      '-ar', '44100',
      '-ac', '2',
      '-shortest',
      '-movflags', '+faststart',
      finalPath
    ])

    const sizeMB = (statSync(finalPath).size / (1024 * 1024)).toFixed(2)
    const totalSec = ((Date.now() - startedAt) / 1000).toFixed(1)
    console.log(
      `[DONE] ${finalPath} (${sizeMB} MB | ${width}×${height}@${fps}fps | ${(renderMs / 1000).toFixed(1)}s | 音效 ${audioMeta.oneshots} 触发 + ${audioMeta.tapeSegments} 磁带段 | 耗时 ${totalSec}s)`
    )
    return {
      path: finalPath,
      sizeBytes: statSync(finalPath).size,
      width,
      height,
      fps,
      durationSec: renderMs / 1000,
      oneshots: audioMeta.oneshots,
      tapeSegments: audioMeta.tapeSegments
    }
  } finally {
    if (!encProc.killed && encProc.exitCode === null) {
      encProc.stdin.destroy()
      encProc.kill('SIGKILL')
    }
    rmSync(tmpVideo, { force: true })
    rmSync(tmpWav, { force: true })
  }
}

async function fetchCatalog(client, baseUrl) {
  const loaded = new Promise(resolveLoad => client.once('Page.loadEventFired', resolveLoad))
  await client.send('Page.navigate', { url: `${baseUrl}?clean&capture` })
  await loaded
  const catalog = await client.eval(`(async () => {
    for (let i = 0; i < 100 && !window.__RENDER_STAGE__; i++) await new Promise(r => setTimeout(r, 40));
    if (!window.__RENDER_STAGE__?.catalog?.length) throw new Error('__RENDER_STAGE__.catalog 未初始化');
    return window.__RENDER_STAGE__.catalog;
  })()`)
  return catalog
}

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (opts.help) {
    printHelp()
    return
  }

  const browserPath = findBrowser()
  const ffmpegPath = findFfmpeg()
  const port = await findFreePort()
  const baseUrl = `http://127.0.0.1:${port}/`
  const outDir = resolve(root, opts.out)

  const devProc = spawn(process.execPath, [resolve(root, 'tools/dev.mjs')], {
    cwd: root,
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1' },
    stdio: ['ignore', 'pipe', 'pipe']
  })

  let chromeProc
  let client
  try {
    await waitForServer(baseUrl)
    const launched = await launchChrome(browserPath)
    chromeProc = launched.proc
    client = new CDPClient(launched.pageWsUrl)
    await client.ready
    await client.send('Page.enable')
    await client.send('Runtime.enable')

    const errors = []
    client.on('Runtime.exceptionThrown', params => {
      errors.push(`exception: ${params.exceptionDetails?.text} ${params.exceptionDetails?.exception?.description || ''}`)
    })
    client.on('Runtime.consoleAPICalled', params => {
      if (params.type === 'error') {
        errors.push(`console.error: ${params.args.map(a => a.value ?? a.description).join(' ')}`)
      }
    })

    const catalog = await fetchCatalog(client, baseUrl)
    const epList = resolveEpisodeSpecs(opts.ep, catalog)

    const results = []
    for (const ep of epList) {
      for (const aspect of opts.aspectList) {
        results.push(
          await renderOne({
            client,
            baseUrl,
            ffmpegPath,
            ep,
            aspect,
            fps: opts.fps,
            crf: opts.crf,
            scale: opts.scale,
            lossless: opts.lossless,
            duration: opts.duration,
            outDir
          })
        )
      }
    }

    if (errors.length) {
      throw new Error(`渲染期间页面出现控制台/运行时错误:\n${errors.join('\n')}`)
    }
    console.log(`\n全部导出完成，共生成 ${results.length} 个成片文件 -> ${outDir}`)
  } finally {
    client?.close()
    chromeProc?.kill('SIGKILL')
    devProc.kill('SIGKILL')
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(err => {
    console.error('RENDER FAIL:', err)
    process.exitCode = 1
  })
}
