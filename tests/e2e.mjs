import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const saveShots = process.env.QA_SHOTS === '1'
const port = Number(process.env.E2E_PORT) || 5191
const baseUrl = `http://127.0.0.1:${port}/`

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
  throw new Error('未找到 Chrome/Chromium/Edge 可执行文件，可通过环境变量 CHROME_PATH 指定')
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
    await new Promise(r => setTimeout(r, 200))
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
  async screenshot(outFile) {
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' })
    mkdirSync(resolve(root, 'outputs'), { recursive: true })
    writeFileSync(resolve(root, 'outputs', outFile), Buffer.from(data, 'base64'))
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

const sleep = ms => new Promise(r => setTimeout(r, ms))

async function waitUntil(client, jsPredicate, timeoutMs = 25000, label = 'condition') {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (await client.eval(`Boolean(${jsPredicate})`)) return
    await sleep(120)
  }
  throw new Error(`等待超时 (${timeoutMs}ms): ${label}`)
}

async function pressKey(client, key, code, keyCode) {
  await client.send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: keyCode })
  await client.send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: keyCode })
}

async function setViewport(client, width, height) {
  await client.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false
  })
}

async function navigate(client, url) {
  const loaded = new Promise(resolveLoad => client.once('Page.loadEventFired', resolveLoad))
  await client.send('Page.navigate', { url })
  await loaded
  await sleep(450)
}

async function run() {
  const browserPath = findBrowser()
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
    await client.send('Log.enable')

    const errors = []
    client.on('Runtime.exceptionThrown', params => {
      errors.push(`exception: ${params.exceptionDetails?.text} ${params.exceptionDetails?.exception?.description || ''}`)
    })
    client.on('Runtime.consoleAPICalled', params => {
      if (params.type === 'error') {
        errors.push(`console.error: ${params.args.map(a => a.value ?? a.description).join(' ')}`)
      }
    })

    // 1. 16:9 Wide layout check + QQ tab replay regression + IE menu check
    await setViewport(client, 1440, 810)
    await navigate(client, baseUrl)

    const initial = await client.eval(`({
      counter: document.querySelector('.counter')?.textContent,
      fault: document.querySelector('[role="alert"]')?.textContent || '',
      preflight: document.querySelector('.preflight')?.textContent || '',
      hasRain: Boolean(document.querySelector('#friend-rain')),
      imagesLoaded: [...document.querySelectorAll('img')].every(img => img.complete && img.naturalWidth > 0)
    })`)
    assert.equal(initial.counter, '00:00 / 01:00')
    assert.equal(initial.fault, '')
    assert.equal(initial.preflight, '')
    assert.equal(initial.hasRain, true)
    assert.equal(initial.imagesLoaded, true)

    // Regression: switch QQ to 「群」 tab (hides #friend-rain) and open IE menu, then press R to replay
    await client.eval(`
      [...document.querySelectorAll('.tabs button')].find(b => b.textContent.includes('群')).click();
      [...document.querySelectorAll('.ie-menu button')].find(b => b.textContent.includes('帮助')).click();
    `)
    await sleep(150)
    const tabSwitched = await client.eval(`({
      hasRain: Boolean(document.querySelector('#friend-rain')),
      ieDropdownOpen: Boolean(document.querySelector('.ie-dropdown'))
    })`)
    assert.equal(tabSwitched.hasRain, false, '切换到群标签后 #friend-rain 应暂时隐藏')
    assert.equal(tabSwitched.ieDropdownOpen, true, '点击 IE 帮助菜单后应打开下拉列表')

    // Replay at 4x and verify tab & dropdown reset cleanly and full 60s show finishes with 0 faults
    await client.eval(`
      const sel = document.querySelector('[aria-label="播放倍速"]');
      sel.value = '4';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      sel.blur();
    `)
    await pressKey(client, 'r', 'KeyR', 82)
    await sleep(300)

    const afterReplayReset = await client.eval(`({
      hasRain: Boolean(document.querySelector('#friend-rain')),
      ieDropdownOpen: Boolean(document.querySelector('.ie-dropdown'))
    })`)
    assert.equal(afterReplayReset.hasRain, true, '重播后 QQ 应自动回到好友标签并显示 #friend-rain')
    assert.equal(afterReplayReset.ieDropdownOpen, false, '重播后 IE 下拉菜单应自动收起')

    // Pause / resume sanity check
    await pressKey(client, ' ', 'Space', 32)
    const pausedT1 = await client.eval(`document.querySelector('.counter')?.textContent`)
    await sleep(550)
    const pausedT2 = await client.eval(`document.querySelector('.counter')?.textContent`)
    assert.equal(pausedT1, pausedT2, '暂停期间计时器应保持静止')
    await pressKey(client, ' ', 'Space', 32)

    await waitUntil(
      client,
      `document.querySelector('.play')?.textContent.includes('再播') || document.querySelector('[role="alert"]')`,
      25000,
      '16:9 full playthrough'
    )
    const wideEnd = await client.eval(`({
      playLabel: document.querySelector('.play')?.textContent,
      fault: document.querySelector('[role="alert"]')?.textContent || '',
      clock: document.querySelector('#clock')?.textContent,
      dialogs: document.querySelectorAll('.dialog').length
    })`)
    assert.equal(wideEnd.fault, '', `16:9 演出报错: ${wideEnd.fault}`)
    assert.match(wideEnd.playLabel, /再播/)
    assert.equal(wideEnd.clock, '03:14')
    assert.equal(wideEnd.dialogs, 7)
    if (saveShots) await client.screenshot('qa-wide-end.png')

    // 2. 9:16 Portrait layout + Scene 4 #draft close-up left-edge check + clean mode playthrough
    await setViewport(client, 648, 1152)
    await client.eval(`[...document.querySelectorAll('.hud button')].find(b => b.textContent === '16:9').click()`)
    await sleep(250)

    // Jump to Scene 4 (index 3: 删掉重打) at 4x and verify #draft isn't clipped on the left after camera focus
    await client.eval(`
      const sceneSel = document.querySelector('[aria-label="选择幕"]');
      sceneSel.value = '3';
      sceneSel.dispatchEvent(new Event('change', { bubbles: true }));
      sceneSel.blur();
    `)
    await sleep(150)
    await pressKey(client, ' ', 'Space', 32)
    await sleep(950) // ~3.8s virtual time into Scene 4: camera focused on #draft & IME typing active
    await pressKey(client, ' ', 'Space', 32)

    const portraitFocus = await client.eval(`(() => {
      const film = document.querySelector('#film').getBoundingClientRect();
      const draft = document.querySelector('#draft').getBoundingClientRect();
      const ime = document.querySelector('.ime')?.getBoundingClientRect() || null;
      return {
        filmLeft: Math.round(film.left),
        filmRight: Math.round(film.right),
        draftLeft: Math.round(draft.left),
        draftText: document.querySelector('#draft').value,
        imeLeft: ime ? Math.round(ime.left) : null,
        fault: document.querySelector('[role="alert"]')?.textContent || ''
      };
    })()`)
    assert.equal(portraitFocus.fault, '')
    assert.ok(
      portraitFocus.draftLeft >= portraitFocus.filmLeft - 2,
      `9:16 竖屏特写 #draft 左侧被裁切: draftLeft=${portraitFocus.draftLeft} < filmLeft=${portraitFocus.filmLeft}`
    )
    if (saveShots) await client.screenshot('qa-tall-scene4.png')

    // Hide HUD with H and run full 9:16 clean replay to end
    await pressKey(client, 'h', 'KeyH', 72)
    await pressKey(client, 'r', 'KeyR', 82)
    await sleep(250)
    const hudCount = await client.eval(`document.querySelectorAll('.hud').length`)
    assert.equal(hudCount, 0, '按 H 后应进入纯净录屏模式隐藏 HUD')

    await waitUntil(client, `document.querySelectorAll('.dialog').length === 7`, 25000, '9:16 clean playthrough')
    await sleep(400)
    if (saveShots) await client.screenshot('qa-tall-end.png')

    // 3. Standalone file:// HTML smoke check
    const previewFile = resolve(root, 'outputs/0314-Preview.html')
    assert.ok(existsSync(previewFile), 'outputs/0314-Preview.html 不存在，请先运行 npm run build:all')
    await setViewport(client, 1440, 810)
    await navigate(client, pathToFileURL(previewFile).href)
    const standalone = await client.eval(`({
      counter: document.querySelector('.counter')?.textContent,
      imagesOk: [...document.querySelectorAll('img')].every(img => img.complete && img.naturalWidth > 0),
      fault: document.querySelector('[role="alert"]')?.textContent || ''
    })`)
    assert.equal(standalone.counter, '00:00 / 01:00')
    assert.equal(standalone.imagesOk, true)
    assert.equal(standalone.fault, '')

    assert.deepEqual(errors, [], `检测到页面控制台或运行时错误:\n${errors.join('\n')}`)
    console.log(
      `E2E PASS: 16:9 full run (${wideEnd.dialogs} dialogs, clock=${wideEnd.clock}), QQ tab reset OK, 9:16 #draft focus left=${portraitFocus.draftLeft}>=${portraitFocus.filmLeft}, clean mode OK, standalone file:// OK, 0 console/page errors.`
    )
  } finally {
    client?.close()
    chromeProc?.kill('SIGKILL')
    devProc.kill('SIGKILL')
  }
}

run().catch(err => {
  console.error('E2E FAIL:', err)
  process.exitCode = 1
})
