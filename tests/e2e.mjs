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

async function setSelectValue(client, ariaLabel, value) {
  await client.eval(`(() => {
    const sel = document.querySelector('[aria-label="${ariaLabel}"]');
    if (!sel) throw new Error('Missing select: ${ariaLabel}');
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
    setter.call(sel, '${value}');
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    sel.blur();
  })()`)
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

    // 1. EP01 16:9 Wide layout check + QQ tab replay regression + IE menu check
    await setViewport(client, 1440, 810)
    await navigate(client, baseUrl)

    const initial = await client.eval(`({
      counter: document.querySelector('.counter')?.textContent,
      fault: document.querySelector('[role="alert"]')?.textContent || '',
      preflight: document.querySelector('.preflight')?.textContent || '',
      hasRain: Boolean(document.querySelector('#friend-rain')),
      epCount: document.querySelectorAll('[aria-label="选择剧集"] option').length,
      imagesLoaded: [...document.querySelectorAll('img')].every(img => img.complete && img.naturalWidth > 0)
    })`)
    assert.equal(initial.counter, '00:00 / 01:00')
    assert.equal(initial.fault, '')
    assert.equal(initial.preflight, '')
    assert.equal(initial.hasRain, true)
    assert.equal(initial.epCount, 4, 'HUD 应提供完整第一季 4 集切换下拉框')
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
    await setSelectValue(client, '播放倍速', '4')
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
      'EP01 16:9 full playthrough'
    )
    const wideEnd = await client.eval(`({
      playLabel: document.querySelector('.play')?.textContent,
      fault: document.querySelector('[role="alert"]')?.textContent || '',
      clock: document.querySelector('#clock')?.textContent,
      dialogs: document.querySelectorAll('.dialog').length
    })`)
    assert.equal(wideEnd.fault, '', `EP01 16:9 演出报错: ${wideEnd.fault}`)
    assert.match(wideEnd.playLabel, /再播/)
    assert.equal(wideEnd.clock, '03:14')
    assert.equal(wideEnd.dialogs, 7)
    if (saveShots) await client.screenshot('qa-wide-end.png')

    // 2. EP01 9:16 Portrait layout + Scene 4 #draft close-up left-edge check + clean mode playthrough
    await setViewport(client, 648, 1152)
    await client.eval(`[...document.querySelectorAll('.hud button')].find(b => b.textContent === '16:9').click()`)
    await sleep(250)

    await setSelectValue(client, '选择幕', '3')
    await sleep(150)
    await pressKey(client, ' ', 'Space', 32)
    await sleep(950)
    await pressKey(client, ' ', 'Space', 32)

    const portraitFocus = await client.eval(`(() => {
      const film = document.querySelector('#film').getBoundingClientRect();
      const draft = document.querySelector('#draft').getBoundingClientRect();
      return {
        filmLeft: Math.round(film.left),
        draftLeft: Math.round(draft.left),
        fault: document.querySelector('[role="alert"]')?.textContent || ''
      };
    })()`)
    assert.equal(portraitFocus.fault, '')
    assert.ok(
      portraitFocus.draftLeft >= portraitFocus.filmLeft - 2,
      `EP01 9:16 竖屏特写 #draft 左侧被裁切: draftLeft=${portraitFocus.draftLeft} < filmLeft=${portraitFocus.filmLeft}`
    )
    if (saveShots) await client.screenshot('qa-tall-scene4.png')

    await pressKey(client, 'h', 'KeyH', 72)
    await pressKey(client, 'r', 'KeyR', 82)
    await sleep(250)
    assert.equal(await client.eval(`document.querySelectorAll('.hud').length`), 0, '按 H 后应进入纯净录屏模式隐藏 HUD')

    await waitUntil(client, `document.querySelectorAll('.dialog').length === 7`, 25000, 'EP01 9:16 clean playthrough')
    await sleep(400)
    if (saveShots) await client.screenshot('qa-tall-end.png')

    // 3. EP02 16:9 — switch via HUD dropdown, verify Qzone, Notepad typing, AV alerts, BSOD, and closing TitleCard
    await setViewport(client, 1440, 810)
    await navigate(client, baseUrl)
    await setSelectValue(client, '选择剧集', 'ep02')
    await sleep(300)

    const ep02Init = await client.eval(`(() => {
      const photo = document.querySelector('#qzone-photo')?.getBoundingClientRect();
      const eerie = document.querySelector('#visitor-eerie')?.getBoundingClientRect();
      const page = document.querySelector('.webpage')?.getBoundingClientRect();
      return {
        url: location.search,
        title: document.title,
        hasQzone: Boolean(document.querySelector('.qzone')),
        hasEerie: Boolean(eerie),
        hasShortcut: Boolean(document.querySelector('#shortcut-notepad')),
        eerieUnclipped: Boolean(eerie && page && eerie.top >= page.top && eerie.bottom <= page.bottom - 1),
        photoUnclipped: Boolean(photo && page && photo.top >= page.top && photo.bottom <= page.bottom - 1),
        fault: document.querySelector('[role="alert"]')?.textContent || '',
        preflight: document.querySelector('.preflight')?.textContent || ''
      };
    })()`)
    assert.match(ep02Init.url, /ep=ep02/)
    assert.match(ep02Init.title, /EP02/)
    assert.equal(ep02Init.hasQzone, true, 'EP02 初始应渲染 2006 QQ 空间')
    assert.equal(ep02Init.hasEerie, true, 'EP02 应包含异常访客 #visitor-eerie')
    assert.equal(ep02Init.hasShortcut, true, '桌面应包含上机记录.txt 记事本快捷方式')
    assert.equal(ep02Init.eerieUnclipped, true, 'EP02 16:9 下 #visitor-eerie 应完整显示不被 IE 底栏裁切')
    assert.equal(ep02Init.photoUnclipped, true, 'EP02 16:9 下 #qzone-photo 应完整显示不被 IE 底栏裁切')
    assert.equal(ep02Init.fault, '')
    assert.equal(ep02Init.preflight, '')
    if (saveShots) await client.screenshot('qa-ep02-wide-qzone.png')

    // Capture EP02 key props via scene seeks + full 4x run
    await setSelectValue(client, '播放倍速', '4')
    if (saveShots) {
      // Scene 2: Notepad self-typing
      await setSelectValue(client, '选择幕', '1')
      await sleep(150)
      await pressKey(client, ' ', 'Space', 32)
      await waitUntil(client, `document.querySelector('#notepad-text')?.value.includes('是谁')`, 8000, 'EP02 notepad typing')
      await pressKey(client, ' ', 'Space', 32)
      await client.screenshot('qa-ep02-wide-notepad.png')

      // Scene 4: Antivirus alert popups
      await setSelectValue(client, '选择幕', '3')
      await sleep(150)
      await pressKey(client, ' ', 'Space', 32)
      await waitUntil(client, `document.querySelectorAll('.av-dialog').length >= 2`, 8000, 'EP02 AV alerts')
      await pressKey(client, ' ', 'Space', 32)
      await client.screenshot('qa-ep02-wide-av.png')

      // Scene 6: BSOD before closing titlecard (verify ghost pointer is hidden on BSOD)
      await setSelectValue(client, '选择幕', '5')
      await sleep(150)
      await pressKey(client, ' ', 'Space', 32)
      await waitUntil(client, `Boolean(document.querySelector('#bsod')) && !document.querySelector('#titlecard')`, 8000, 'EP02 BSOD')
      await pressKey(client, ' ', 'Space', 32)
      const ghostHidden = await client.eval(`document.querySelector('.ghost')?.classList.contains('hidden')`)
      assert.equal(ghostHidden, true, '蓝屏期间应隐藏虚拟鼠标指针')
      await client.screenshot('qa-ep02-wide-bsod.png')
    }

    // Full EP02 16:9 playthrough from 00:00 to 01:00
    await pressKey(client, 'r', 'KeyR', 82)
    await waitUntil(client, `Boolean(document.querySelector('#titlecard'))`, 5000, 'EP02 opening titlecard')
    await waitUntil(
      client,
      `document.querySelector('.play')?.textContent.includes('再播') || document.querySelector('[role="alert"]')`,
      25000,
      'EP02 16:9 full playthrough'
    )
    const ep02WideEnd = await client.eval(`({
      playLabel: document.querySelector('.play')?.textContent,
      fault: document.querySelector('[role="alert"]')?.textContent || '',
      clock: document.querySelector('#clock')?.textContent,
      hasBsod: Boolean(document.querySelector('#bsod')),
      hasTitleCard: Boolean(document.querySelector('#titlecard')),
      avCount: document.querySelectorAll('.av-dialog').length,
      notepadHasText: Boolean(document.querySelector('#notepad-text')?.value.includes('坐在电脑前'))
    })`)
    assert.equal(ep02WideEnd.fault, '', `EP02 16:9 演出报错: ${ep02WideEnd.fault}`)
    assert.match(ep02WideEnd.playLabel, /再播/)
    assert.equal(ep02WideEnd.clock, '03:14')
    assert.equal(ep02WideEnd.hasBsod, true, 'EP02 结尾应保留蓝屏底层')
    assert.equal(ep02WideEnd.hasTitleCard, true, 'EP02 结尾应展示留白字幕卡')
    assert.equal(ep02WideEnd.avCount, 3, 'EP02 全程应触发 3 次杀毒警报弹窗')
    assert.equal(ep02WideEnd.notepadHasText, true, 'EP02 记事本应保留自动敲入台词')

    // 4. EP02 9:16 Portrait via URL query (?ep=ep02&aspect=9:16) — full playthrough + HUD & photo checks
    await setViewport(client, 648, 1152)
    await navigate(client, `${baseUrl}?ep=ep02&aspect=9:16`)
    const ep02TallInit = await client.eval(`(() => {
      const hud = document.querySelector('.hud')?.getBoundingClientRect();
      const shortcuts = document.querySelector('.shortcuts')?.getBoundingClientRect();
      const photo = document.querySelector('#qzone-photo')?.getBoundingClientRect();
      const eerie = document.querySelector('#visitor-eerie')?.getBoundingClientRect();
      const page = document.querySelector('.webpage')?.getBoundingClientRect();
      return {
        hasTall: Boolean(document.querySelector('.desk.tall')),
        hudBottom: hud ? Math.round(hud.bottom) : 0,
        shortcutsTop: shortcuts ? Math.round(shortcuts.top) : 0,
        eerieUnclipped: Boolean(eerie && page && eerie.top >= page.top && eerie.bottom <= page.bottom - 1),
        photoUnclipped: Boolean(photo && page && photo.top >= page.top && photo.bottom <= page.bottom - 1),
        fault: document.querySelector('[role="alert"]')?.textContent || ''
      };
    })()`)
    assert.equal(ep02TallInit.hasTall, true)
    assert.equal(ep02TallInit.fault, '')
    assert.equal(ep02TallInit.eerieUnclipped, true, 'EP02 9:16 下 #visitor-eerie 应完整显示不被裁切')
    assert.equal(ep02TallInit.photoUnclipped, true, 'EP02 9:16 下 #qzone-photo 应完整显示不被裁切')

    await setSelectValue(client, '播放倍速', '4')
    await pressKey(client, 'r', 'KeyR', 82)
    await waitUntil(
      client,
      `document.querySelector('.play')?.textContent.includes('再播') || document.querySelector('[role="alert"]')`,
      25000,
      'EP02 9:16 full playthrough'
    )
    const ep02TallEnd = await client.eval(`({
      playLabel: document.querySelector('.play')?.textContent,
      fault: document.querySelector('[role="alert"]')?.textContent || '',
      hasBsod: Boolean(document.querySelector('#bsod')),
      hasTitleCard: Boolean(document.querySelector('#titlecard'))
    })`)
    assert.equal(ep02TallEnd.fault, '', `EP02 9:16 演出报错: ${ep02TallEnd.fault}`)
    assert.match(ep02TallEnd.playLabel, /再播/)
    assert.equal(ep02TallEnd.hasBsod, true)
    assert.equal(ep02TallEnd.hasTitleCard, true)
    if (saveShots) {
      // Capture clean 9:16 BSOD frame for visual QA
      await setSelectValue(client, '选择幕', '5')
      await sleep(150)
      await pressKey(client, 'h', 'KeyH', 72)
      await pressKey(client, ' ', 'Space', 32)
      await waitUntil(client, `Boolean(document.querySelector('#bsod')) && !document.querySelector('#titlecard')`, 8000, 'EP02 9:16 BSOD')
      await pressKey(client, ' ', 'Space', 32)
      await client.screenshot('qa-ep02-tall-bsod.png')
    }

    // 5. EP03 16:9 & 9:16 — cmd.exe counter-control, eerie TTPlayer lyrics, self-QQ chat, BSOD & TitleCard
    await setViewport(client, 1440, 810)
    await navigate(client, `${baseUrl}?ep=ep03`)
    await setSelectValue(client, '播放倍速', '4')
    if (saveShots) {
      // Scene 2: cmd.exe counter-control reply
      await setSelectValue(client, '选择幕', '1')
      await sleep(150)
      await pressKey(client, ' ', 'Space', 32)
      await waitUntil(client, `document.querySelector('#cmd-output')?.textContent.includes('48 小时')`, 8000, 'EP03 cmd reply')
      await pressKey(client, ' ', 'Space', 32)
      await client.screenshot('qa-ep03-wide-cmd.png')

      // Scene 5: self-QQ chat + IP tip (wait for camera focus to settle)
      await setSelectValue(client, '选择幕', '4')
      await sleep(150)
      await pressKey(client, ' ', 'Space', 32)
      await waitUntil(client, `Boolean(document.querySelector('#ip-tip'))`, 8000, 'EP03 self IP tip')
      await sleep(280)
      await pressKey(client, ' ', 'Space', 32)
      await client.screenshot('qa-ep03-wide-selfchat.png')
    }
    await pressKey(client, 'r', 'KeyR', 82)
    await waitUntil(
      client,
      `document.querySelector('.play')?.textContent.includes('再播') || document.querySelector('[role="alert"]')`,
      25000,
      'EP03 16:9 full playthrough'
    )
    const ep03WideEnd = await client.eval(`({
      playLabel: document.querySelector('.play')?.textContent,
      fault: document.querySelector('[role="alert"]')?.textContent || '',
      clock: document.querySelector('#clock')?.textContent,
      cmdHasReply: Boolean(document.querySelector('#cmd-output')?.textContent.includes('不是你')),
      chatTitle: document.querySelector('#chat .caption b')?.textContent || '',
      hasBsod: Boolean(document.querySelector('#bsod')),
      hasTitleCard: Boolean(document.querySelector('#titlecard'))
    })`)
    assert.equal(ep03WideEnd.fault, '', `EP03 16:9 演出报错: ${ep03WideEnd.fault}`)
    assert.match(ep03WideEnd.playLabel, /再播/)
    assert.equal(ep03WideEnd.clock, '03:14')
    assert.equal(ep03WideEnd.cmdHasReply, true, 'EP03 终端应记录反控回复')
    assert.match(ep03WideEnd.chatTitle, /风过无痕/, 'EP03 聊天对象应为本人账号 风过无痕')
    assert.equal(ep03WideEnd.hasBsod, true)
    assert.equal(ep03WideEnd.hasTitleCard, true)

    await setViewport(client, 648, 1152)
    await navigate(client, `${baseUrl}?ep=ep03&aspect=9:16`)
    await setSelectValue(client, '播放倍速', '4')
    await pressKey(client, 'r', 'KeyR', 82)
    await waitUntil(
      client,
      `document.querySelector('.play')?.textContent.includes('再播') || document.querySelector('[role="alert"]')`,
      25000,
      'EP03 9:16 full playthrough'
    )
    const ep03TallEnd = await client.eval(`({
      fault: document.querySelector('[role="alert"]')?.textContent || '',
      hasBsod: Boolean(document.querySelector('#bsod')),
      hasTitleCard: Boolean(document.querySelector('#titlecard'))
    })`)
    assert.equal(ep03TallEnd.fault, '', `EP03 9:16 演出报错: ${ep03TallEnd.fault}`)
    assert.equal(ep03TallEnd.hasBsod, true)
    assert.equal(ep03TallEnd.hasTitleCard, true)
    if (saveShots) {
      await setSelectValue(client, '选择幕', '1')
      await sleep(150)
      await pressKey(client, 'h', 'KeyH', 72)
      await pressKey(client, ' ', 'Space', 32)
      await waitUntil(client, `document.querySelector('#cmd-output')?.textContent.includes('不是你')`, 8000, 'EP03 9:16 cmd')
      await pressKey(client, ' ', 'Space', 32)
      const tallCmdBox = await client.eval(`(() => {
        const film = document.querySelector('#film').getBoundingClientRect();
        const cmd = document.querySelector('#cmd').getBoundingClientRect();
        return { cmdLeft: Math.round(cmd.left), cmdRight: Math.round(cmd.right), filmLeft: Math.round(film.left), filmRight: Math.round(film.right) };
      })()`)
      assert.ok(
        tallCmdBox.cmdLeft >= tallCmdBox.filmLeft - 2 && tallCmdBox.cmdRight <= tallCmdBox.filmRight + 2,
        `EP03 9:16 终端窗口水平溢出: cmd=[${tallCmdBox.cmdLeft}, ${tallCmdBox.cmdRight}] vs film=[${tallCmdBox.filmLeft}, ${tallCmdBox.filmRight}]`
      )
      await client.screenshot('qa-ep03-tall-cmd.png')
    }

    // 6. EP04 16:9 & 9:16 — Season 1 Finale twist: grey self avatar, updated news, 值班交接单.txt, shutdown denied
    await setViewport(client, 1440, 810)
    await navigate(client, `${baseUrl}?ep=ep04`)
    const ep04Init = await client.eval(`({
      shortcutLabel: document.querySelector('#shortcut-notepad span')?.textContent || '',
      newsTitle: document.querySelector('.news h2')?.textContent || '',
      meOffline: Boolean(document.querySelector('.qq-user .face.offline')),
      fault: document.querySelector('[role="alert"]')?.textContent || ''
    })`)
    assert.equal(ep04Init.shortcutLabel, '值班交接单.txt', 'EP04 桌面记事本快捷方式应动态显示 值班交接单.txt')
    assert.match(ep04Init.newsTitle, /林默/)
    assert.equal(ep04Init.meOffline, true, 'EP04 本人 QQ 头像应呈灰色离线态')
    assert.equal(ep04Init.fault, '')

    await setSelectValue(client, '播放倍速', '4')
    if (saveShots) {
      await client.screenshot('qa-ep04-wide-news.png')
      // Scene 4: shutdown denied in cmd + AV alert
      await setSelectValue(client, '选择幕', '3')
      await sleep(150)
      await pressKey(client, ' ', 'Space', 32)
      await waitUntil(client, `document.querySelectorAll('.av-dialog').length >= 1`, 8000, 'EP04 shutdown denied')
      await pressKey(client, ' ', 'Space', 32)
      await client.screenshot('qa-ep04-wide-shutdown.png')
    }
    await pressKey(client, 'r', 'KeyR', 82)
    await waitUntil(
      client,
      `document.querySelector('.play')?.textContent.includes('再播') || document.querySelector('[role="alert"]')`,
      25000,
      'EP04 16:9 full playthrough'
    )
    const ep04WideEnd = await client.eval(`({
      playLabel: document.querySelector('.play')?.textContent,
      fault: document.querySelector('[role="alert"]')?.textContent || '',
      clock: document.querySelector('#clock')?.textContent,
      selfPortraitOffline: Boolean(document.querySelector('.portrait.self .face.offline')),
      cmdDenied: Boolean(document.querySelector('#cmd-output')?.textContent.includes('拒绝访问')),
      hasBsod: Boolean(document.querySelector('#bsod')),
      titleText: document.querySelector('#titlecard h1')?.textContent || ''
    })`)
    assert.equal(ep04WideEnd.fault, '', `EP04 16:9 演出报错: ${ep04WideEnd.fault}`)
    assert.match(ep04WideEnd.playLabel, /再播/)
    assert.equal(ep04WideEnd.clock, '03:14')
    assert.equal(ep04WideEnd.selfPortraitOffline, true, 'EP04 聊天窗右下角本人头像应呈灰色离线')
    assert.equal(ep04WideEnd.cmdDenied, true, 'EP04 终端应拒绝 shutdown 关机命令')
    assert.equal(ep04WideEnd.hasBsod, true)
    assert.match(ep04WideEnd.titleText, /从来就没有下过机/)
    if (saveShots) await client.screenshot('qa-ep04-wide-finale.png')

    await setViewport(client, 648, 1152)
    await navigate(client, `${baseUrl}?ep=ep04&aspect=9:16`)
    await setSelectValue(client, '播放倍速', '4')
    await pressKey(client, 'r', 'KeyR', 82)
    await waitUntil(
      client,
      `document.querySelector('.play')?.textContent.includes('再播') || document.querySelector('[role="alert"]')`,
      25000,
      'EP04 9:16 full playthrough'
    )
    const ep04TallEnd = await client.eval(`({
      fault: document.querySelector('[role="alert"]')?.textContent || '',
      hasBsod: Boolean(document.querySelector('#bsod')),
      hasTitleCard: Boolean(document.querySelector('#titlecard'))
    })`)
    assert.equal(ep04TallEnd.fault, '', `EP04 9:16 演出报错: ${ep04TallEnd.fault}`)
    assert.equal(ep04TallEnd.hasBsod, true)
    assert.equal(ep04TallEnd.hasTitleCard, true)

    // 7. Standalone file:// HTML smoke check (EP01 -> EP02 -> EP04)
    const previewFile = resolve(root, 'outputs/0314-Preview.html')
    assert.ok(existsSync(previewFile), 'outputs/0314-Preview.html 不存在，请先运行 npm run build:all')
    await setViewport(client, 1440, 810)
    await navigate(client, pathToFileURL(previewFile).href)
    const standaloneEp01 = await client.eval(`({
      counter: document.querySelector('.counter')?.textContent,
      epCount: document.querySelectorAll('[aria-label="选择剧集"] option').length,
      imagesOk: [...document.querySelectorAll('img')].every(img => img.complete && img.naturalWidth > 0),
      fault: document.querySelector('[role="alert"]')?.textContent || ''
    })`)
    assert.equal(standaloneEp01.counter, '00:00 / 01:00')
    assert.equal(standaloneEp01.epCount, 4)
    assert.equal(standaloneEp01.imagesOk, true)
    assert.equal(standaloneEp01.fault, '')

    await setSelectValue(client, '选择剧集', 'ep02')
    await sleep(200)
    assert.equal(await client.eval(`Boolean(document.querySelector('.qzone'))`), true)
    await setSelectValue(client, '选择剧集', 'ep04')
    await sleep(200)
    const standaloneEp04 = await client.eval(`({
      meOffline: Boolean(document.querySelector('.qq-user .face.offline')),
      shortcutLabel: document.querySelector('#shortcut-notepad span')?.textContent || '',
      fault: document.querySelector('[role="alert"]')?.textContent || ''
    })`)
    assert.equal(standaloneEp04.meOffline, true)
    assert.equal(standaloneEp04.shortcutLabel, '值班交接单.txt')
    assert.equal(standaloneEp04.fault, '')

    assert.deepEqual(errors, [], `检测到页面控制台或运行时错误:\n${errors.join('\n')}`)
    console.log(
      `E2E PASS: Season 1 complete (EP01-EP04 × 16:9/9:16 + Qzone unclipped + cmd.exe + self-QQ + grey-avatar finale + standalone file:// OK), 0 console/page errors.`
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
