import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const saveShots = process.env.QA_SHOTS === '1'
const scope = (process.env.E2E_SCOPE || 'all').toLowerCase()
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
    this.ws.addEventListener('close', () => {
      for (const [, entry] of this.pending) entry.reject(new Error('CDP WebSocket closed unexpectedly'))
      this.pending.clear()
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
    await sleep(110)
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
  await sleep(380)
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

async function runFullEpisode(client, epId, aspect = '16:9') {
  const isTall = aspect === '9:16'
  await setViewport(client, isTall ? 648 : 1440, isTall ? 1152 : 810)
  await navigate(client, `${baseUrl}?ep=${epId}${isTall ? '&aspect=9:16' : ''}`)
  await setSelectValue(client, '播放倍速', '4')
  await pressKey(client, 'r', 'KeyR', 82)
  await waitUntil(
    client,
    `document.querySelector('.play')?.textContent.includes('再播') || document.querySelector('[role="alert"]')`,
    28000,
    `${epId} ${aspect} full playthrough`
  )
  const end = await client.eval(`({
    playLabel: document.querySelector('.play')?.textContent || '',
    fault: document.querySelector('[role="alert"]')?.textContent || '',
    preflight: document.querySelector('.preflight')?.textContent || '',
    clock: document.querySelector('#clock')?.textContent || '',
    hasBsod: Boolean(document.querySelector('#bsod')),
    hasTitleCard: Boolean(document.querySelector('#titlecard')),
    titleText: document.querySelector('#titlecard h1')?.textContent || '',
    notepadText: document.querySelector('#notepad-text')?.value || '',
    mailPreview: document.querySelector('#mail-preview')?.textContent || '',
    lanLog: document.querySelector('#lan-log')?.textContent || '',
    chatLog: document.querySelector('#chat')?.textContent || '',
    hasRadioMic: Boolean(document.querySelector('#radio-mic')),
    radioPost1: document.querySelector('#radio-post-1')?.textContent || '',
    stationText: document.querySelector('#station')?.textContent || '',
    explorerDetails: document.querySelector('#explorer-details')?.textContent || '',
    viewerText: document.querySelector('#photo-image')?.textContent || '',
    machineBadge: document.querySelector('#machine-badge')?.textContent || '',
    imagesOk: [...document.querySelectorAll('img')].every(img => img.complete && img.naturalWidth > 0)
  })`)
  assert.equal(end.fault, '', `${epId} ${aspect} 演出报错: ${end.fault}`)
  assert.equal(end.preflight, '', `${epId} ${aspect} 预检告警: ${end.preflight}`)
  assert.match(end.playLabel, /再播/, `${epId} ${aspect} 应完整播放至结尾`)
  assert.equal(end.clock, '03:14', `${epId} ${aspect} 结尾时钟应停在 03:14`)
  assert.equal(end.imagesOk, true, `${epId} ${aspect} 页面内图片应全部加载成功`)
  return end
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

    // 1. Multi-season HUD check + Season 1 regression (EP01, EP02, EP04)
    await setViewport(client, 1440, 810)
    await navigate(client, baseUrl)
    const initial = await client.eval(`({
      counter: document.querySelector('.counter')?.textContent,
      fault: document.querySelector('[role="alert"]')?.textContent || '',
      preflight: document.querySelector('.preflight')?.textContent || '',
      epCount: document.querySelectorAll('[aria-label="选择剧集"] option').length,
      seasonGroups: document.querySelectorAll('[aria-label="选择剧集"] optgroup').length,
      imagesLoaded: [...document.querySelectorAll('img')].every(img => img.complete && img.naturalWidth > 0)
    })`)
    assert.equal(initial.counter, '00:00 / 01:00')
    assert.equal(initial.fault, '')
    assert.equal(initial.preflight, '')
    assert.equal(initial.epCount, 20, 'HUD 应提供完整五季 20 集切换列表')
    assert.equal(initial.seasonGroups, 5, 'HUD 剧集下拉框应按五季分组')
    assert.equal(initial.imagesLoaded, true)

    if (scope !== 's5') {

    // Regression: switch QQ tab + open IE menu, replay resets both
    await client.eval(`
      [...document.querySelectorAll('.tabs button')].find(b => b.textContent.includes('群')).click();
      [...document.querySelectorAll('.ie-menu button')].find(b => b.textContent.includes('帮助')).click();
    `)
    await sleep(120)
    await setSelectValue(client, '播放倍速', '4')
    await pressKey(client, 'r', 'KeyR', 82)
    await sleep(260)
    const resetCheck = await client.eval(`({
      hasRain: Boolean(document.querySelector('#friend-rain')),
      ieDropdownOpen: Boolean(document.querySelector('.ie-dropdown'))
    })`)
    assert.equal(resetCheck.hasRain, true)
    assert.equal(resetCheck.ieDropdownOpen, false)

    await waitUntil(
      client,
      `document.querySelector('.play')?.textContent.includes('再播') || document.querySelector('[role="alert"]')`,
      25000,
      'EP01 16:9 playthrough'
    )
    assert.equal(await client.eval(`document.querySelectorAll('.dialog').length`), 0)

    // Verify EP02 Qzone unclipped + EP04 finale regression
    await setSelectValue(client, '选择剧集', 'ep02')
    await sleep(250)
    const ep02Check = await client.eval(`(() => {
      const photo = document.querySelector('#qzone-photo')?.getBoundingClientRect();
      const eerie = document.querySelector('#visitor-eerie')?.getBoundingClientRect();
      const page = document.querySelector('.webpage')?.getBoundingClientRect();
      return {
        eerieUnclipped: Boolean(eerie && page && eerie.top >= page.top && eerie.bottom <= page.bottom - 1),
        photoUnclipped: Boolean(photo && page && photo.top >= page.top && photo.bottom <= page.bottom - 1)
      };
    })()`)
    assert.equal(ep02Check.eerieUnclipped, true)
    assert.equal(ep02Check.photoUnclipped, true)
    await runFullEpisode(client, 'ep04', '16:9')

    // 2. Season 2 full verification (EP05-EP08 in 16:9 + EP05/EP08 in 9:16 + QA shots of IPMSG, Outlook Express, Qzone, Finale)
    await setViewport(client, 1440, 810)
    await navigate(client, `${baseUrl}?ep=s2e01`)
    const ep05Init = await client.eval(`({
      url: location.search,
      qqTitle: document.querySelector('#qq .caption b')?.textContent || '',
      hasLanShortcut: Boolean(document.querySelector('#shortcut-lan')),
      forumBar: document.querySelector('.crumb')?.textContent || ''
    })`)
    assert.match(ep05Init.url, /ep=ep05/, '别名 ?ep=s2e01 应自动解析为 ep05')
    assert.equal(ep05Init.qqTitle, '腾讯QQ 2004')
    assert.equal(ep05Init.hasLanShortcut, true, '第二季桌面应挂载飞鸽传书快捷方式')
    assert.match(ep05Init.forumBar, /东河二中吧/)

    if (saveShots) {
      await setSelectValue(client, '播放倍速', '4')
      // Scene 2: IPMSG 2004 LAN broadcast
      await setSelectValue(client, '选择幕', '1')
      await sleep(140)
      await pressKey(client, ' ', 'Space', 32)
      await waitUntil(client, `document.querySelectorAll('.lan-msg').length >= 2`, 8000, 'EP05 LAN broadcast')
      await sleep(220)
      await pressKey(client, ' ', 'Space', 32)
      const lanRowUnclipped = await client.eval(`(() => {
        const box = document.querySelector('#lan-hosts')?.getBoundingClientRect();
        const row = document.querySelector('#lan-host-node00')?.getBoundingClientRect();
        return Boolean(box && row && row.top >= box.top && row.bottom <= box.bottom + 1);
      })()`)
      assert.equal(lanRowUnclipped, true, 'EP05 飞鸽传书第 5 行 NODE-00 主机应完整显示不被裁切')
      await client.screenshot('qa-s2-ep05-wide-lan.png')

      // Scene 3: Outlook Express 6 email client
      await setSelectValue(client, '选择幕', '2')
      await sleep(140)
      await pressKey(client, ' ', 'Space', 32)
      await waitUntil(client, `Boolean(document.querySelector('#mail:not([hidden])')) && Boolean(document.querySelector('#mail-attach'))`, 8000, 'EP05 Outlook Express')
      await sleep(220)
      await pressKey(client, ' ', 'Space', 32)
      await client.screenshot('qa-s2-ep05-wide-mail.png')
    }
    const ep05Wide = await runFullEpisode(client, 'ep05', '16:9')
    assert.equal(ep05Wide.hasBsod, false)
    assert.equal(ep05Wide.hasTitleCard, false)
    assert.match(ep05Wide.lanLog, /橡皮/)

    const ep05Tall = await runFullEpisode(client, 'ep05', '9:16')
    assert.equal(ep05Tall.hasBsod, false)
    assert.equal(ep05Tall.hasTitleCard, false)
    if (saveShots) {
      await setSelectValue(client, '选择幕', '1')
      await sleep(140)
      await pressKey(client, 'h', 'KeyH', 72)
      await pressKey(client, ' ', 'Space', 32)
      await waitUntil(client, `document.querySelectorAll('.lan-msg').length >= 2`, 8000, 'EP05 9:16 LAN')
      await sleep(220)
      await pressKey(client, ' ', 'Space', 32)
      const tallLanBox = await client.eval(`(() => {
        const film = document.querySelector('#film').getBoundingClientRect();
        const lan = document.querySelector('#lan').getBoundingClientRect();
        return { left: Math.round(lan.left), right: Math.round(lan.right), fLeft: Math.round(film.left), fRight: Math.round(film.right) };
      })()`)
      assert.ok(
        tallLanBox.left >= tallLanBox.fLeft - 2 && tallLanBox.right <= tallLanBox.fRight + 2,
        `EP05 9:16 飞鸽传书窗口水平溢出: [${tallLanBox.left}, ${tallLanBox.right}] vs [${tallLanBox.fLeft}, ${tallLanBox.fRight}]`
      )
      await client.screenshot('qa-s2-ep05-tall-lan.png')
    }

    const ep06Wide = await runFullEpisode(client, 'ep06', '16:9')
    assert.equal(ep06Wide.hasBsod, false)
    assert.equal(ep06Wide.hasTitleCard, false)
    assert.match(ep06Wide.mailPreview, /坐那儿的人也回来了/)

    // EP07: verify dynamic Qzone owner (苏禾/白鸽不回信, NOT hardcoded 听雨)
    await setViewport(client, 1440, 810)
    await navigate(client, `${baseUrl}?ep=ep07`)
    const ep07Init = await client.eval(`(() => {
      const ownerNick = document.querySelector('.qz-owner b')?.textContent || '';
      const photo = document.querySelector('#qzone-photo')?.getBoundingClientRect();
      const eerie = document.querySelector('#visitor-eerie')?.getBoundingClientRect();
      const page = document.querySelector('.webpage')?.getBoundingClientRect();
      return {
        ownerNick,
        eerieUnclipped: Boolean(eerie && page && eerie.top >= page.top && eerie.bottom <= page.bottom - 1),
        photoUnclipped: Boolean(photo && page && photo.top >= page.top && photo.bottom <= page.bottom - 1)
      };
    })()`)
    assert.equal(ep07Init.ownerNick, '白鸽不回信', 'EP07 QQ 空间主人应动态显示 白鸽不回信')
    assert.equal(ep07Init.eerieUnclipped, true, 'EP07 16:9 异常访客应完整不被裁切')
    assert.equal(ep07Init.photoUnclipped, true, 'EP07 16:9 空间相册应完整不被裁切')
    if (saveShots) await client.screenshot('qa-s2-ep07-wide-qzone.png')
    const ep07Wide = await runFullEpisode(client, 'ep07', '16:9')
    assert.equal(ep07Wide.hasBsod, false)
    assert.equal(ep07Wide.hasTitleCard, false)
    assert.match(ep07Wide.chatLog, /明天放学别/)

    // EP08 Season 2 Finale (16:9 + 9:16)
    const ep08Wide = await runFullEpisode(client, 'ep08', '16:9')
    assert.equal(ep08Wide.hasBsod, false)
    assert.equal(ep08Wide.hasTitleCard, false)
    assert.match(ep08Wide.notepadText, /93\.14/)
    if (saveShots) {
      await setSelectValue(client, '选择幕', '3')
      await sleep(140)
      await pressKey(client, ' ', 'Space', 32)
      await waitUntil(client, `document.querySelector('#lan-log')?.textContent.includes('风过无痕')`, 8000, 'EP08 cross-timeline LAN')
      await sleep(220)
      await pressKey(client, ' ', 'Space', 32)
      await client.screenshot('qa-s2-ep08-wide-crosstime.png')
    }
    await runFullEpisode(client, 'ep08', '9:16')

    // 3. Season 3 full verification (EP09-EP12 in 16:9 + EP09/EP12 in 9:16 + FM 93.14 Radio unclipped assertions)
    await setViewport(client, 1440, 810)
    await navigate(client, `${baseUrl}?ep=s3e01`)
    const ep09WideInit = await client.eval(`(() => {
      const photo = document.querySelector('#radio-photo')?.getBoundingClientRect();
      const listeners = document.querySelector('#radio-listeners')?.getBoundingClientRect();
      const page = document.querySelector('.webpage')?.getBoundingClientRect();
      return {
        url: location.search,
        qqTitle: document.querySelector('#qq .caption b')?.textContent || '',
        hasRadio: Boolean(document.querySelector('.radio-page')),
        hasMailShortcut: Boolean(document.querySelector('#shortcut-mail')),
        photoUnclipped: Boolean(photo && page && photo.top >= page.top && photo.bottom <= page.bottom - 1),
        listenersVisible: Boolean(listeners && page && listeners.top >= page.top && listeners.bottom <= page.bottom - 1)
      };
    })()`)
    assert.match(ep09WideInit.url, /ep=ep09/, '别名 ?ep=s3e01 应自动解析为 ep09')
    assert.equal(ep09WideInit.qqTitle, '腾讯QQ 2008')
    assert.equal(ep09WideInit.hasRadio, true, 'EP09 初始应渲染 FM 93.14 午夜网络电台直播页')
    assert.equal(ep09WideInit.hasMailShortcut, true, '第三季桌面应挂载听众邮箱快捷方式')
    assert.equal(ep09WideInit.photoUnclipped, true, 'EP09 16:9 电台导播监控图应完整不被 IE 底栏裁切')
    assert.equal(ep09WideInit.listenersVisible, true)

    const ep09Wide = await runFullEpisode(client, 'ep09', '16:9')
    assert.equal(ep09Wide.hasBsod, false)
    assert.equal(ep09Wide.hasTitleCard, false)
    assert.equal(ep09Wide.hasRadioMic, true)
    assert.match(ep09Wide.radioPost1, /喘气/)
    if (saveShots) {
      await setSelectValue(client, '选择幕', '0')
      await sleep(140)
      await pressKey(client, ' ', 'Space', 32)
      await waitUntil(client, `document.querySelector('#radio-post-1')?.textContent.includes('风过无痕')`, 8000, 'EP09 radio post')
      await sleep(220)
      await pressKey(client, ' ', 'Space', 32)
      await client.screenshot('qa-s3-ep09-wide-radio.png')
    }

    // EP09 9:16 portrait radio unclipped check
    await setViewport(client, 648, 1152)
    await navigate(client, `${baseUrl}?ep=ep09&aspect=9:16`)
    const ep09TallInit = await client.eval(`(() => {
      const photo = document.querySelector('#radio-photo')?.getBoundingClientRect();
      const page = document.querySelector('.webpage')?.getBoundingClientRect();
      return { photoUnclipped: Boolean(photo && page && photo.top >= page.top && photo.bottom <= page.bottom - 1) };
    })()`)
    assert.equal(ep09TallInit.photoUnclipped, true, 'EP09 9:16 电台导播监控图应完整不被裁切')
    if (saveShots) await client.screenshot('qa-s3-ep09-tall-radio.png')
    await runFullEpisode(client, 'ep09', '9:16')

    const ep10Wide = await runFullEpisode(client, 'ep10', '16:9')
    assert.equal(ep10Wide.hasBsod, false)
    assert.equal(ep10Wide.hasTitleCard, false)
    assert.match(ep10Wide.notepadText, /三点十四/)

    const ep11Wide = await runFullEpisode(client, 'ep11', '16:9')
    assert.equal(ep11Wide.hasBsod, false)
    assert.equal(ep11Wide.hasTitleCard, false)
    assert.match(ep11Wide.radioPost1, /话筒前还坐着一个人/)
    if (saveShots) {
      await setSelectValue(client, '选择幕', '1')
      await sleep(140)
      await pressKey(client, ' ', 'Space', 32)
      await waitUntil(client, `document.querySelector('#cmd-output')?.textContent.includes('旧病案库')`, 8000, 'EP11 7 nodes cmd')
      await sleep(220)
      await pressKey(client, ' ', 'Space', 32)
      await client.screenshot('qa-s3-ep11-wide-nodes.png')
    }

    // EP12 Season 3 Finale (Zhou Yu POV + Shen Yan NODE-01 + Season 4 Hospital cliffhanger)
    await setViewport(client, 1440, 810)
    await navigate(client, `${baseUrl}?ep=ep12`)
    const ep12Init = await client.eval(`({
      meNick: document.querySelector('.qq-user b')?.textContent || '',
      shortcutLabel: document.querySelector('#shortcut-notepad span')?.textContent || ''
    })`)
    assert.equal(ep12Init.meNick, '听雨', 'EP12 季终视角应切换为周宇（听雨）')
    assert.equal(ep12Init.shortcutLabel, '周宇的调查笔记.txt')

    const ep12Wide = await runFullEpisode(client, 'ep12', '16:9')
    assert.equal(ep12Wide.hasBsod, false)
    assert.equal(ep12Wide.hasTitleCard, false)
    assert.match(ep12Wide.chatLog, /刚刚我给谁开的门/)
    if (saveShots) {
      await setSelectValue(client, '选择幕', '3')
      await sleep(140)
      await pressKey(client, ' ', 'Space', 32)
      await waitUntil(client, `document.querySelector('#radio-post-1')?.textContent.includes('沈砚')`, 8000, 'EP12 Shen Yan live radio')
      await sleep(240)
      await pressKey(client, ' ', 'Space', 32)
      await client.screenshot('qa-s3-ep12-wide-radio.png')
    }

    const ep12Tall = await runFullEpisode(client, 'ep12', '9:16')
    assert.equal(ep12Tall.hasBsod, false)
    assert.equal(ep12Tall.hasTitleCard, false)
    assert.match(ep12Tall.chatLog, /刚刚我给谁开的门/)
    if (saveShots) {
      await pressKey(client, 'h', 'KeyH', 72)
      await sleep(120)
      await client.screenshot('qa-s3-ep12-tall-finale.png')
    }

    // 4. Season 4 full verification (EP13-EP16 in 16:9 + EP13/EP16 in 9:16 + HIS Archive, Tianya BBS, Foxmail 6.5)
    await setViewport(client, 1440, 810)
    await navigate(client, `${baseUrl}?ep=s4e01`)
    const ep13Init = await client.eval(`(() => {
      const photo = document.querySelector('#ty-photo')?.getBoundingClientRect();
      const page = document.querySelector('.webpage')?.getBoundingClientRect();
      return {
        url: location.search,
        qqTitle: document.querySelector('#qq .caption b')?.textContent || '',
        meNick: document.querySelector('.qq-user b')?.textContent || '',
        hasHisShortcut: Boolean(document.querySelector('#shortcut-his')),
        hasTianya: Boolean(document.querySelector('.tianya')),
        photoVisible: Boolean(photo && page && photo.width > 100 && photo.height > 80)
      };
    })()`)
    assert.match(ep13Init.url, /ep=ep13/, '别名 ?ep=s4e01 应自动解析为 ep13')
    assert.equal(ep13Init.qqTitle, '腾讯QQ 2009')
    assert.equal(ep13Init.meNick, '寂寞沙洲冷', '第四季 EP13 视角应为寂寞沙洲冷（顾明）')
    assert.equal(ep13Init.hasHisShortcut, true, '第四季桌面应挂载 HIS 病案检索终端快捷方式')
    assert.equal(ep13Init.hasTianya, true, 'EP13 初始应渲染 2009 天涯社区·莲蓬鬼话页面')
    assert.equal(ep13Init.photoVisible, true, 'EP13 天涯帖子实拍图应正常渲染')
    if (saveShots) await client.screenshot('qa-s4-ep13-wide-tianya.png')

    if (saveShots) {
      await setSelectValue(client, '播放倍速', '4')
      await setSelectValue(client, '选择幕', '1')
      await sleep(140)
      await pressKey(client, ' ', 'Space', 32)
      await waitUntil(client, `Boolean(document.querySelector('#his-row-rec_1999'))`, 8000, 'EP13 HIS search result')
      await sleep(220)
      await pressKey(client, ' ', 'Space', 32)
      const hisNoteUnclipped = await client.eval(`(() => {
        const box = document.querySelector('#his-detail')?.getBoundingClientRect();
        const note = document.querySelector('#his-detail .eerie-note')?.getBoundingClientRect();
        return Boolean(box && note && note.top >= box.top && note.bottom <= box.bottom + 1);
      })()`)
      assert.equal(hisNoteUnclipped, true, 'EP13 16:9 HIS 病程红字备注应完整显示不被裁切')
      await client.screenshot('qa-s4-ep13-wide-his.png')
    }
    const ep13Wide = await runFullEpisode(client, 'ep13', '16:9')
    assert.equal(ep13Wide.hasTitleCard, true)
    assert.match(ep13Wide.titleText, /1999/)

    const ep13Tall = await runFullEpisode(client, 'ep13', '9:16')
    assert.equal(ep13Tall.hasTitleCard, true)
    if (saveShots) {
      await setSelectValue(client, '选择幕', '1')
      await sleep(140)
      await pressKey(client, 'h', 'KeyH', 72)
      await pressKey(client, ' ', 'Space', 32)
      await waitUntil(client, `Boolean(document.querySelector('#his-row-rec_1999'))`, 8000, 'EP13 9:16 HIS')
      await sleep(220)
      await pressKey(client, ' ', 'Space', 32)
      const tallHisBox = await client.eval(`(() => {
        const film = document.querySelector('#film').getBoundingClientRect();
        const his = document.querySelector('#his').getBoundingClientRect();
        return { left: Math.round(his.left), right: Math.round(his.right), fLeft: Math.round(film.left), fRight: Math.round(film.right) };
      })()`)
      assert.ok(
        tallHisBox.left >= tallHisBox.fLeft - 2 && tallHisBox.right <= tallHisBox.fRight + 2,
        `EP13 9:16 HIS 病案窗口水平溢出: [${tallHisBox.left}, ${tallHisBox.right}] vs [${tallHisBox.fLeft}, ${tallHisBox.fRight}]`
      )
      await client.screenshot('qa-s4-ep13-tall-his.png')
    }

    // EP14: verify HIS initial DH-1999-0314-00 + Foxmail 6.5 title
    await setViewport(client, 1440, 810)
    await navigate(client, `${baseUrl}?ep=ep14`)
    const ep14Init = await client.eval(`({
      hisText: document.querySelector('#his-detail')?.textContent || '',
      mailTitle: document.querySelector('#mail .caption b')?.textContent || ''
    })`)
    assert.match(ep14Init.hisText, /DH-1999-0314-00/, 'EP14 初始应展示 1999 倒错病历详情')
    assert.match(ep14Init.hisText, /沈砚/, 'EP14 病历详情应包含家属签字 沈砚')
    assert.match(ep14Init.mailTitle, /Foxmail 6\.5/, '第四季邮件客户端应显示 Foxmail 6.5')
    if (saveShots) {
      await setSelectValue(client, '播放倍速', '4')
      await setSelectValue(client, '选择幕', '2')
      await sleep(140)
      await pressKey(client, ' ', 'Space', 32)
      await waitUntil(client, `Boolean(document.querySelector('#mail:not([hidden])'))`, 8000, 'EP14 Foxmail')
      await sleep(220)
      await pressKey(client, ' ', 'Space', 32)
      await client.screenshot('qa-s4-ep14-wide-foxmail.png')
    }
    const ep14Wide = await runFullEpisode(client, 'ep14', '16:9')
    assert.equal(ep14Wide.hasBsod, true)

    const ep15Wide = await runFullEpisode(client, 'ep15', '16:9')
    assert.equal(ep15Wide.hasBsod, true)

    // EP16 Season 4 Finale (Xu Yan POV + Gu Ming rescued + K314 Station cliffhanger)
    await setViewport(client, 1440, 810)
    await navigate(client, `${baseUrl}?ep=s4e04`)
    const ep16Init = await client.eval(`({
      url: location.search,
      meNick: document.querySelector('.qq-user b')?.textContent || '',
      shortcutLabel: document.querySelector('#shortcut-notepad span')?.textContent || ''
    })`)
    assert.match(ep16Init.url, /ep=ep16/, '别名 ?ep=s4e04 应自动解析为 ep16')
    assert.equal(ep16Init.meNick, '零点自习室', 'EP16 季终视角应切换为许言（零点自习室）')
    assert.equal(ep16Init.shortcutLabel, '十年病案核对单.txt')

    const ep16Wide = await runFullEpisode(client, 'ep16', '16:9')
    assert.equal(ep16Wide.hasBsod, true)
    assert.equal(ep16Wide.hasTitleCard, true)
    assert.match(ep16Wide.titleText, /老火车站/)
    if (saveShots) {
      await pressKey(client, 'h', 'KeyH', 72)
      await sleep(120)
      await client.screenshot('qa-s4-ep16-wide-finale.png')
    }

    const ep16Tall = await runFullEpisode(client, 'ep16', '9:16')
    assert.equal(ep16Tall.hasTitleCard, true)
    }

    // 5. Season 5 full verification (EP17-EP20: Personal & Public Desktop Profiles + Character Remarks + Explorer + StationDesk)
    await setViewport(client, 1440, 810)
    await navigate(client, `${baseUrl}?ep=s5e01`)
    const ep17Init = await client.eval(`({
      url: location.search,
      meLabel: document.querySelector('.qq-user b')?.textContent || '',
      buddyLabel: document.querySelector('#friend-zhouyu')?.textContent || '',
      badge: document.querySelector('#machine-badge')?.textContent || '',
      hasStationShortcut: Boolean(document.querySelector('#shortcut-station')),
      hasMinesweeper: [...document.querySelectorAll('.shortcuts span')].some(s => s.textContent === '扫雷')
    })`)
    assert.match(ep17Init.url, /ep=ep17/, '别名 ?ep=s5e01 应自动解析为 ep17')
    assert.equal(ep17Init.meLabel, '许言（零点自习室）', 'EP17 QQ 顶栏应显示清晰人物备注 许言（零点自习室）')
    assert.equal(ep17Init.buddyLabel, '周宇（听雨）', 'EP17 QQ 好友备注应显示 周宇（听雨）')
    assert.match(ep17Init.badge, /东河老站公共机/, 'EP17 任务栏应自然标示东河老站公共机')
    assert.equal(ep17Init.hasStationShortcut, true)
    assert.equal(ep17Init.hasMinesweeper, true, '公共车站电脑应有扫雷等工作台痕迹')
    if (saveShots) await client.screenshot('qa-s5-ep17-wide-desktop.png')

    const ep17Wide = await runFullEpisode(client, 'ep17', '16:9')
    assert.equal(ep17Wide.hasBsod, false)
    assert.equal(ep17Wide.hasTitleCard, false)
    assert.match(ep17Wide.stationText, /周宇/)
    assert.match(ep17Wide.chatLog, /你来送谁/)
    if (saveShots) await client.screenshot('qa-s5-ep17-wide-end.png')
    await runFullEpisode(client, 'ep17', '9:16')

    const ep18Wide = await runFullEpisode(client, 'ep18', '16:9')
    assert.equal(ep18Wide.hasBsod, false)
    assert.equal(ep18Wide.hasTitleCard, false)
    assert.match(ep18Wide.stationText, /定长 00:08/)
    if (saveShots) await client.screenshot('qa-s5-ep18-wide-audio.png')

    await setViewport(client, 1440, 810)
    await navigate(client, `${baseUrl}?ep=ep19`)
    const ep19Init = await client.eval(`({
      badge: document.querySelector('#machine-badge')?.textContent || '',
      meLabel: document.querySelector('.qq-user b')?.textContent || '',
      hasSuheFolder: Boolean(document.querySelector('#shortcut-suhe-folder')),
      has01Folder: Boolean(document.querySelector('#shortcut-xy-01'))
    })`)
    assert.match(ep19Init.badge, /许言的笔记本/, 'EP19 应为许言个人笔记本')
    assert.equal(ep19Init.meLabel, '许言（零点自习室）')
    assert.equal(ep19Init.has01Folder, true)
    assert.equal(ep19Init.hasSuheFolder, true, '许言桌面应保留唯一未编号的 苏禾的东西')
    if (saveShots) await client.screenshot('qa-s5-ep19-wide-xuyan.png')

    const ep19Wide = await runFullEpisode(client, 'ep19', '16:9')
    assert.equal(ep19Wide.hasBsod, false)
    assert.equal(ep19Wide.hasTitleCard, false)
    assert.match(ep19Wide.viewerText, /2010-1111-0314/)
    if (saveShots) await client.screenshot('qa-s5-ep19-wide-end.png')

    await setViewport(client, 1440, 810)
    await navigate(client, `${baseUrl}?ep=s5e04`)
    const ep20Init = await client.eval(`({
      url: location.search,
      badge: document.querySelector('#machine-badge')?.textContent || '',
      meLabel: document.querySelector('.qq-user b')?.textContent || '',
      hasLinmoFolder: Boolean(document.querySelector('#shortcut-linmo-folder')),
      firstGroupText: document.querySelector('.buddy-list .group')?.textContent || ''
    })`)
    assert.match(ep20Init.url, /ep=ep20/, '别名 ?ep=s5e04 应自动解析为 ep20')
    assert.match(ep20Init.badge, /周宇的电脑/, 'EP20 应为周宇个人电脑')
    assert.equal(ep20Init.meLabel, '周宇（听雨）')
    assert.equal(ep20Init.hasLinmoFolder, true, '周宇桌面应显示 林默发来的 文件夹')
    assert.match(ep20Init.firstGroupText, /\/4\]/, '周宇高中同学分组应显示幽灵计数 [1/4]（可见3人+已删1人）')
    if (saveShots) await client.screenshot('qa-s5-ep20-wide-zhouyu.png')

    const ep20Wide = await runFullEpisode(client, 'ep20', '16:9')
    assert.equal(ep20Wide.hasBsod, false)
    assert.equal(ep20Wide.hasTitleCard, false)
    assert.match(ep20Wide.stationText, /异地保管/)
    assert.match(ep20Wide.chatLog, /不听我给我妈打电话/)
    if (saveShots) await client.screenshot('qa-s5-ep20-wide-end.png')

    const ep20Tall = await runFullEpisode(client, 'ep20', '9:16')
    assert.equal(ep20Tall.hasBsod, false)
    assert.match(ep20Tall.chatLog, /不听我给我妈打电话/)

    // 6. Standalone file:// HTML smoke check across all 5 seasons (EP01 -> EP05 -> EP09 -> EP13 -> EP17 -> EP19 -> EP20)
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
    assert.equal(standaloneEp01.epCount, 20)
    assert.equal(standaloneEp01.imagesOk, true)
    assert.equal(standaloneEp01.fault, '')

    for (const target of ['ep05', 'ep09', 'ep13', 'ep17', 'ep19', 'ep20']) {
      await setSelectValue(client, '选择剧集', target)
      await sleep(220)
      const check = await client.eval(`({
        imagesOk: [...document.querySelectorAll('img')].every(img => img.complete && img.naturalWidth > 0),
        fault: document.querySelector('[role="alert"]')?.textContent || ''
      })`)
      assert.equal(check.imagesOk, true, `单页离线包切至 ${target} 后图片加载失败`)
      assert.equal(check.fault, '', `单页离线包切至 ${target} 后报错: ${check.fault}`)
    }

    assert.deepEqual(errors, [], `检测到页面控制台或运行时错误:\n${errors.join('\n')}`)
    console.log(
      `E2E PASS: All 5 Seasons (scope=${scope}, EP01-EP20 × 16:9/9:16 + Personal/Public Desktop Profiles + Explorer + StationDesk + standalone file:// OK), 0 console/page errors.`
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
