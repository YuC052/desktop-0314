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

async function runFullEpisode(client, epId, aspect = '4:3') {
  const isTall = aspect === '9:16'
  const isWide = aspect === '16:9'
  await setViewport(client, isTall ? 648 : 1440, isTall ? 1152 : isWide ? 810 : 1080)
  const aspectQuery = aspect === '4:3' ? '' : `&aspect=${encodeURIComponent(aspect)}`
  await navigate(client, `${baseUrl}?ep=${epId}${aspectQuery}`)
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
    aspect: document.querySelector('[aria-label="选择画幅"]')?.value || '',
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

    // 1. Multi-season HUD check + 4:3 default + 16:9/9:16 switcher check + Season 1 regression
    await setViewport(client, 1440, 1080)
    await navigate(client, baseUrl)
    const initial = await client.eval(`({
      counter: document.querySelector('.counter')?.textContent,
      fault: document.querySelector('[role="alert"]')?.textContent || '',
      preflight: document.querySelector('.preflight')?.textContent || '',
      aspect: document.querySelector('[aria-label="选择画幅"]')?.value || '',
      filmW: document.querySelector('#film')?.offsetWidth || 0,
      filmH: document.querySelector('#film')?.offsetHeight || 0,
      rasterW: document.querySelector('.raster')?.offsetWidth || 0,
      rasterH: document.querySelector('.raster')?.offsetHeight || 0,
      epCount: document.querySelectorAll('[aria-label="选择剧集"] option').length,
      seasonGroups: document.querySelectorAll('[aria-label="选择剧集"] optgroup').length,
      imagesLoaded: [...document.querySelectorAll('img')].every(img => img.complete && img.naturalWidth > 0)
    })`)
    assert.equal(initial.counter, '00:00 / 01:00')
    assert.equal(initial.fault, '')
    assert.equal(initial.preflight, '')
    assert.equal(initial.aspect, 'classic', '默认画幅应为 4:3 (classic)')
    assert.equal(initial.filmW, 1440, '默认 4:3 输出舞台宽应为 1440')
    assert.equal(initial.filmH, 1080, '默认 4:3 输出舞台高应为 1080')
    assert.equal(initial.rasterW, 1024, '默认 4:3 桌面逻辑宽应为 1024')
    assert.equal(initial.rasterH, 768, '默认 4:3 桌面逻辑高应为 768')
    assert.equal(initial.epCount, 23, 'HUD 应提供完整六季 23 集切换列表')
    assert.equal(initial.seasonGroups, 6, 'HUD 剧集下拉框应按六季分组')
    assert.equal(initial.imagesLoaded, true)

    // Verify switching 4:3 -> 16:9 -> 9:16 -> 4:3 via HUD selector
    for (const [val, fw, fh, rw, rh] of [
      ['wide', 1920, 1080, 1152, 648],
      ['tall', 1080, 1920, 648, 1152],
      ['classic', 1440, 1080, 1024, 768]
    ]) {
      await setSelectValue(client, '选择画幅', val)
      await sleep(140)
      const switched = await client.eval(`({
        filmW: document.querySelector('#film')?.offsetWidth || 0,
        filmH: document.querySelector('#film')?.offsetHeight || 0,
        rasterW: document.querySelector('.raster')?.offsetWidth || 0,
        rasterH: document.querySelector('.raster')?.offsetHeight || 0,
        deskClass: document.querySelector('.desk')?.className || ''
      })`)
      assert.equal(switched.filmW, fw, `切换 ${val} 后舞台宽应为 ${fw}`)
      assert.equal(switched.filmH, fh, `切换 ${val} 后舞台高应为 ${fh}`)
      assert.equal(switched.rasterW, rw, `切换 ${val} 后逻辑宽应为 ${rw}`)
      assert.equal(switched.rasterH, rh, `切换 ${val} 后逻辑高应为 ${rh}`)
      assert.ok(switched.deskClass.includes(val), `切换 ${val} 后 .desk 应带 ${val} 类`)
    }

    if (scope !== 's5' && scope !== 's6') {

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

    // 5. Season 5 full verification in 4:3 default (EP17-EP20) + 16:9/9:16 switching
    if (scope !== 's6') {
    await setViewport(client, 1440, 1080)
    await navigate(client, `${baseUrl}?ep=s5e01`)
    const ep17Init = await client.eval(`(() => {
      const film = document.querySelector('#film').getBoundingClientRect();
      const qq = document.querySelector('#qq').getBoundingClientRect();
      const clock = document.querySelector('#clock').getBoundingClientRect();
      return {
        url: location.search,
        aspect: document.querySelector('[aria-label="选择画幅"]')?.value || '',
        qqTitle: document.querySelector('#qq .caption b')?.textContent || '',
        meLabel: document.querySelector('.qq-user b')?.textContent || '',
        buddyLabel: document.querySelector('#friend-zhouyu')?.textContent || '',
        badge: document.querySelector('#machine-badge')?.textContent || '',
        hasStationShortcut: Boolean(document.querySelector('#shortcut-station')),
        hasMinesweeper: [...document.querySelectorAll('.shortcuts span')].some(s => s.textContent === '扫雷'),
        qqUnclipped: qq.left >= film.left && qq.right <= film.right + 1 && qq.bottom <= film.bottom + 1,
        clockUnclipped: clock.left >= film.left && clock.right <= film.right + 1 && clock.bottom <= film.bottom + 1
      };
    })()`)
    assert.match(ep17Init.url, /ep=ep17/, '别名 ?ep=s5e01 应自动解析为 ep17')
    assert.equal(ep17Init.aspect, 'classic', 'EP17 默认应以 4:3 复古画幅打开')
    assert.match(ep17Init.qqTitle, /临时登录/, 'EP17 QQ 标题栏应完整标示临时登录')
    assert.equal(ep17Init.meLabel, '许言（零点自习室）', 'EP17 QQ 顶栏应显示清晰人物备注 许言（零点自习室）')
    assert.equal(ep17Init.buddyLabel, '周宇（听雨）', 'EP17 QQ 好友备注应显示 周宇（听雨）')
    assert.match(ep17Init.badge, /东河老站公共机/, 'EP17 任务栏应自然标示东河老站公共机')
    assert.equal(ep17Init.hasStationShortcut, true)
    assert.equal(ep17Init.hasMinesweeper, true, '公共车站电脑应有扫雷等工作台痕迹')
    assert.equal(ep17Init.qqUnclipped, true, 'EP17 4:3 右侧 QQ 面板不应被裁切')
    assert.equal(ep17Init.clockUnclipped, true, 'EP17 4:3 右下角时钟不应被裁切')
    if (saveShots) {
      await pressKey(client, 'h', 'KeyH', 72)
      await sleep(120)
      await client.screenshot('qa-s5-ep17-4x3-desktop.png')
      await pressKey(client, 'h', 'KeyH', 72)
    }

    const ep17Classic = await runFullEpisode(client, 'ep17', '4:3')
    assert.equal(ep17Classic.hasBsod, false)
    assert.equal(ep17Classic.hasTitleCard, false)
    assert.match(ep17Classic.stationText, /周宇/)
    assert.match(ep17Classic.chatLog, /你来送谁/)
    const ep17EndBounds = await client.eval(`(() => {
      const film = document.querySelector('#film').getBoundingClientRect();
      const chat = document.querySelector('#chat').getBoundingClientRect();
      const qq = document.querySelector('#qq').getBoundingClientRect();
      const clock = document.querySelector('#clock').getBoundingClientRect();
      return {
        chatOk: chat.left >= film.left && chat.right <= film.right + 1,
        qqOk: qq.right <= film.right + 1,
        clockOk: clock.right <= film.right + 1 && clock.bottom <= film.bottom + 1
      };
    })()`)
    assert.equal(ep17EndBounds.chatOk, true, 'EP17 4:3 结尾聊天框不应被裁切')
    assert.equal(ep17EndBounds.qqOk, true, 'EP17 4:3 结尾右侧 QQ 不应被裁切')
    assert.equal(ep17EndBounds.clockOk, true, 'EP17 4:3 结尾时钟不应被裁切')
    if (saveShots) {
      await pressKey(client, 'h', 'KeyH', 72)
      await sleep(120)
      await client.screenshot('qa-s5-ep17-4x3-end.png')
      await pressKey(client, 'h', 'KeyH', 72)
    }
    await runFullEpisode(client, 'ep17', '16:9')
    await runFullEpisode(client, 'ep17', '9:16')

    // EP18 4:3: verify 00:04 splice synchronization (ruler + playhead + hatched second half + caption)
    await setViewport(client, 1440, 1080)
    await navigate(client, `${baseUrl}?ep=ep18`)
    await setSelectValue(client, '播放倍速', '4')
    await setSelectValue(client, '选择幕', '4')
    await sleep(140)
    await pressKey(client, ' ', 'Space', 32)
    await waitUntil(
      client,
      `Boolean(document.querySelector('#station-wave-select .st-hatched')) && (document.querySelector('#station-audio-caption')?.textContent || '').includes('00:04—00:08')`,
      8000,
      'EP18 4s splice sync'
    )
    await sleep(180)
    await pressKey(client, ' ', 'Space', 32)
    const ep18Splice = await client.eval(`({
      rulerText: document.querySelector('#station-audio-ruler')?.textContent || '',
      timeText: document.querySelector('#station-audio-time')?.textContent || '',
      caption: document.querySelector('#station-audio-caption')?.textContent || '',
      hasPlayhead: Boolean(document.querySelector('#station-playhead')),
      hasHatched: Boolean(document.querySelector('#station-wave-select .st-hatched'))
    })`)
    assert.match(ep18Splice.rulerText, /00:00.*00:04.*00:08/, 'EP18 音频标尺应标明 00:00 / 00:04 / 00:08')
    assert.match(ep18Splice.timeText, /当前：00:0[4-8]/, 'EP18 进度读数应同步走到 00:04 以后')
    assert.match(ep18Splice.caption, /00:04—00:08/, 'EP18 字幕应同步标注后半幅补齐')
    assert.equal(ep18Splice.hasPlayhead, true)
    assert.equal(ep18Splice.hasHatched, true)
    if (saveShots) {
      await pressKey(client, 'h', 'KeyH', 72)
      await sleep(120)
      await client.screenshot('qa-s5-ep18-4x3-splice4s.png')
      await pressKey(client, 'h', 'KeyH', 72)
    }

    const ep18Classic = await runFullEpisode(client, 'ep18', '4:3')
    assert.equal(ep18Classic.hasBsod, false)
    assert.equal(ep18Classic.hasTitleCard, false)
    assert.match(ep18Classic.stationText, /定长 00:08/)
    if (saveShots) {
      await pressKey(client, 'h', 'KeyH', 72)
      await sleep(120)
      await client.screenshot('qa-s5-ep18-4x3-end.png')
      await pressKey(client, 'h', 'KeyH', 72)
    }
    await runFullEpisode(client, 'ep18', '16:9')

    // EP19 4:3: numbered folders + "苏禾的东西" + open Foxmail + QQ "周宇（听雨）" simultaneously readable
    await setViewport(client, 1440, 1080)
    await navigate(client, `${baseUrl}?ep=ep19`)
    const ep19Init = await client.eval(`(() => {
      const film = document.querySelector('#film').getBoundingClientRect();
      const f01 = document.querySelector('#shortcut-xy-01')?.getBoundingClientRect();
      const fSuhe = document.querySelector('#shortcut-suhe-folder')?.getBoundingClientRect();
      const mail = document.querySelector('#mail')?.getBoundingClientRect();
      const zhouyu = document.querySelector('#friend-zhouyu')?.getBoundingClientRect();
      const clock = document.querySelector('#clock')?.getBoundingClientRect();
      return {
        badge: document.querySelector('#machine-badge')?.textContent || '',
        meLabel: document.querySelector('.qq-user b')?.textContent || '',
        zhouyuText: document.querySelector('#friend-zhouyu')?.textContent || '',
        foldersClearOfMail: Boolean(f01 && fSuhe && mail && f01.right <= mail.left && fSuhe.right <= mail.left),
        mailClearOfQQ: Boolean(mail && zhouyu && mail.right <= zhouyu.left),
        allInFilm: Boolean(f01 && fSuhe && mail && zhouyu && clock &&
          f01.left >= film.left && zhouyu.right <= film.right + 1 && clock.right <= film.right + 1 && clock.bottom <= film.bottom + 1)
      };
    })()`)
    assert.match(ep19Init.badge, /许言的笔记本/, 'EP19 应为许言个人笔记本')
    assert.equal(ep19Init.meLabel, '许言（零点自习室）')
    assert.equal(ep19Init.zhouyuText, '周宇（听雨）')
    assert.equal(ep19Init.foldersClearOfMail, true, 'EP19 4:3 许言编号文件夹与「苏禾的东西」不应被邮件窗口遮挡')
    assert.equal(ep19Init.mailClearOfQQ, true, 'EP19 4:3 打开邮件后右侧 QQ「周宇（听雨）」不应被遮挡')
    assert.equal(ep19Init.allInFilm, true, 'EP19 4:3 文件夹、邮件、QQ 与时钟应全部落在画幅内')
    if (saveShots) {
      await pressKey(client, 'h', 'KeyH', 72)
      await sleep(120)
      await client.screenshot('qa-s5-ep19-4x3-mail-qq.png')
      await pressKey(client, 'h', 'KeyH', 72)
    }

    const ep19Classic = await runFullEpisode(client, 'ep19', '4:3')
    assert.equal(ep19Classic.hasBsod, false)
    assert.equal(ep19Classic.hasTitleCard, false)
    assert.match(ep19Classic.viewerText, /2010-1111-0314/)
    if (saveShots) {
      await pressKey(client, 'h', 'KeyH', 72)
      await sleep(120)
      await client.screenshot('qa-s5-ep19-4x3-end.png')
      await pressKey(client, 'h', 'KeyH', 72)
    }

    // EP20 4:3: Zhou Yu rainy desktop + "林默发来的" + Scene 3 key push-in/pullback + generous final QQ reading time
    await setViewport(client, 1440, 1080)
    await navigate(client, `${baseUrl}?ep=s5e04`)
    const ep20Init = await client.eval(`(() => {
      const film = document.querySelector('#film').getBoundingClientRect();
      const lm = document.querySelector('#shortcut-linmo-folder')?.getBoundingClientRect();
      const qq = document.querySelector('#qq')?.getBoundingClientRect();
      const clock = document.querySelector('#clock')?.getBoundingClientRect();
      return {
        url: location.search,
        badge: document.querySelector('#machine-badge')?.textContent || '',
        meLabel: document.querySelector('.qq-user b')?.textContent || '',
        hasLinmoFolder: Boolean(lm),
        firstGroupText: document.querySelector('.buddy-list .group')?.textContent || '',
        allVisible: Boolean(lm && qq && clock && lm.left >= film.left && qq.right <= film.right + 1 && clock.right <= film.right + 1)
      };
    })()`)
    assert.match(ep20Init.url, /ep=ep20/, '别名 ?ep=s5e04 应自动解析为 ep20')
    assert.match(ep20Init.badge, /周宇的电脑/, 'EP20 应为周宇个人电脑')
    assert.equal(ep20Init.meLabel, '周宇（听雨）')
    assert.equal(ep20Init.hasLinmoFolder, true, '周宇桌面应显示 林默发来的 文件夹')
    assert.match(ep20Init.firstGroupText, /\/4\]/, '周宇高中同学分组应显示幽灵计数 [1/4]（可见3人+已删1人）')
    assert.equal(ep20Init.allVisible, true, 'EP20 4:3 林默发来的、右侧 QQ 与时钟均应完整可见')
    if (saveShots) {
      await pressKey(client, 'h', 'KeyH', 72)
      await sleep(120)
      await client.screenshot('qa-s5-ep20-4x3-desktop.png')
      await pressKey(client, 'h', 'KeyH', 72)

      // Capture Scene 3 key push-in ("邮电三楼") and pullback
      await setSelectValue(client, '播放倍速', '4')
      await setSelectValue(client, '选择幕', '2')
      await sleep(140)
      await pressKey(client, 'h', 'KeyH', 72)
      await pressKey(client, ' ', 'Space', 32)
      await waitUntil(
        client,
        `Boolean(document.querySelector('#box-key-item')) && (document.querySelector('.world')?.style.transform || '').includes('scale(1.9')`,
        8000,
        'EP20 key zoom'
      )
      await sleep(220)
      await pressKey(client, ' ', 'Space', 32)
      await client.screenshot('qa-s5-ep20-4x3-key-zoom.png')
      await pressKey(client, ' ', 'Space', 32)
      await waitUntil(
        client,
        `(document.querySelector('.world')?.style.transform || '').includes('scale(1)')`,
        8000,
        'EP20 key pullback'
      )
      await sleep(140)
      await pressKey(client, ' ', 'Space', 32)
      await client.screenshot('qa-s5-ep20-4x3-key-pullback.png')
      await pressKey(client, 'h', 'KeyH', 72)
    }

    const ep20Classic = await runFullEpisode(client, 'ep20', '4:3')
    assert.equal(ep20Classic.hasBsod, false)
    assert.equal(ep20Classic.hasTitleCard, false)
    assert.match(ep20Classic.stationText, /异地保管/)
    assert.match(ep20Classic.chatLog, /不听我给我妈打电话/)
    const ep20EndBounds = await client.eval(`(() => {
      const film = document.querySelector('#film').getBoundingClientRect();
      const chat = document.querySelector('#chat').getBoundingClientRect();
      const qq = document.querySelector('#qq').getBoundingClientRect();
      const clock = document.querySelector('#clock').getBoundingClientRect();
      return {
        chatOk: chat.left >= film.left && chat.right <= film.right + 1,
        qqOk: qq.right <= film.right + 1,
        clockOk: clock.right <= film.right + 1 && clock.bottom <= film.bottom + 1
      };
    })()`)
    assert.equal(ep20EndBounds.chatOk, true, 'EP20 4:3 结尾聊天框不应被裁切')
    assert.equal(ep20EndBounds.qqOk, true, 'EP20 4:3 结尾右侧 QQ 不应被裁切')
    assert.equal(ep20EndBounds.clockOk, true, 'EP20 4:3 结尾时钟不应被裁切')
    if (saveShots) {
      await pressKey(client, 'h', 'KeyH', 72)
      await sleep(120)
      await client.screenshot('qa-s5-ep20-4x3-end.png')
      await pressKey(client, 'h', 'KeyH', 72)
    }

    await runFullEpisode(client, 'ep20', '16:9')
    const ep20Tall = await runFullEpisode(client, 'ep20', '9:16')
    assert.equal(ep20Tall.hasBsod, false)
    assert.match(ep20Tall.chatLog, /不听我给我妈打电话/)
    }

    // 6. Season 6 EP21 verification (XP -> Win98 switch, 56-day parcel, 8s dual-ear send/recv, 03:14 3-node align)
    await setViewport(client, 1440, 1080)
    await navigate(client, `${baseUrl}?ep=s6e01`)
    const ep21Init = await client.eval(`(() => {
      const film = document.querySelector('#film').getBoundingClientRect();
      const f01 = document.querySelector('#shortcut-xy-01')?.getBoundingClientRect();
      const fSuhe = document.querySelector('#shortcut-suhe-folder')?.getBoundingClientRect();
      const qq = document.querySelector('#qq')?.getBoundingClientRect();
      const clock = document.querySelector('#clock')?.getBoundingClientRect();
      return {
        url: location.search,
        aspect: document.querySelector('[aria-label="选择画幅"]')?.value || '',
        meLabel: document.querySelector('.qq-user b')?.textContent || '',
        zhouyuText: document.querySelector('#friend-zhouyu')?.textContent || '',
        isWin98: document.querySelector('.desk')?.classList.contains('win98') || false,
        allInFilm: Boolean(f01 && fSuhe && qq && clock && f01.left >= film.left && qq.right <= film.right + 1 && clock.bottom <= film.bottom + 1)
      };
    })()`)
    assert.match(ep21Init.url, /ep=ep21/, '别名 ?ep=s6e01 应自动解析为 ep21')
    assert.equal(ep21Init.aspect, 'classic', 'EP21 默认应以 4:3 打开')
    assert.equal(ep21Init.meLabel, '许言（零点自习室）')
    assert.equal(ep21Init.zhouyuText, '周宇（听雨）')
    assert.equal(ep21Init.isWin98, false, 'EP21 开场应为许言 XP 笔记本而非直接进入 Win98')
    assert.equal(ep21Init.allInFilm, true)

    if (saveShots) {
      await setSelectValue(client, '播放倍速', '4')
      // Beat 1: Xu Yan XP + Zhou Yu alert
      await pressKey(client, 'h', 'KeyH', 72)
      await pressKey(client, 'r', 'KeyR', 82)
      await waitUntil(client, `(document.querySelector('#chat')?.textContent || '').includes('今天才到')`, 8000, 'EP21 Zhou Yu msg')
      await sleep(160)
      await pressKey(client, ' ', 'Space', 32)
      await client.screenshot('qa-s6-ep21-01-xuyan-xp.png')
      await pressKey(client, ' ', 'Space', 32)

      // Beat 2: 56-day parcel query scrolled up to 2010-11-12 with voice call connected
      await waitUntil(client, `Boolean(document.querySelector('#ie:not([hidden])')) && (document.querySelector('.webpage')?.scrollTop ?? 0) > 200`, 10000, 'EP21 parcel scrolled down')
      await waitUntil(client, `Boolean(document.querySelector('#parcel-earliest')) && (document.querySelector('.webpage')?.scrollTop ?? 999) <= 2 && Boolean(document.querySelector('#voice-pill'))`, 10000, 'EP21 parcel top')
      await sleep(100)
      await pressKey(client, ' ', 'Space', 32)
      const parcelCheck = await client.eval(`({
        count: document.querySelector('#parcel-count')?.textContent || '',
        earliest: document.querySelector('#parcel-earliest')?.textContent || ''
      })`)
      assert.match(parcelCheck.count, /56/)
      assert.match(parcelCheck.earliest, /2010-11-12.*收件人已代收/)
      await client.screenshot('qa-s6-ep21-02-parcel56.png')
      await pressKey(client, ' ', 'Space', 32)

      // Beat 3: Gray Windows 98 + HyperTerminal 2011 / 1999 both Shen Yan
      await waitUntil(client, `document.querySelector('.desk')?.classList.contains('win98') && Boolean(document.querySelector('#po-hyperterm')) && Boolean(document.querySelector('#dialup[hidden]'))`, 12000, 'EP21 Win98 HyperTerminal')
      await sleep(320)
      await pressKey(client, ' ', 'Space', 32)
      const termCheck = await client.eval(`({
        col2011: document.querySelector('#po-col-2011')?.textContent || '',
        col1999: document.querySelector('#po-col-1999')?.textContent || ''
      })`)
      assert.match(termCheck.col2011, /实时线路.*2011.*沈砚/)
      assert.match(termCheck.col1999, /当班记录.*1999.*沈砚/)
      await client.screenshot('qa-s6-ep21-03-win98-term.png')
      await pressKey(client, ' ', 'Space', 32)

      // Beat 4: Send channel at 00:04 male throat-clear
      await waitUntil(client, `(document.querySelector('#po-caption')?.textContent || '').includes('嗯，收到了')`, 12000, 'EP21 send 4s')
      await sleep(160)
      await pressKey(client, ' ', 'Space', 32)
      await client.screenshot('qa-s6-ep21-04-send-4s.png')
      await pressKey(client, ' ', 'Space', 32)

      // Beat 5: Recv channel ringback + status "未接"
      await waitUntil(client, `(document.querySelector('#po-caption')?.textContent || '').includes('经过第 4 秒接缝')`, 12000, 'EP21 recv 4s')
      await sleep(180)
      await pressKey(client, ' ', 'Space', 32)
      const recvStatus = await client.eval(`document.querySelector('#po-call-status')?.textContent || ''`)
      assert.match(recvStatus, /未接/)
      await client.screenshot('qa-s6-ep21-05-recv-missed.png')
      await pressKey(client, ' ', 'Space', 32)

      // Beat 6: Back to Xu Yan XP -> Zhou Yu chat window open with "刚才那声“嗯”，是我。"
      await waitUntil(client, `!document.querySelector('.desk')?.classList.contains('win98') && Boolean(document.querySelector('#chat:not([hidden])')) && (document.querySelector('#chat')?.textContent || '').includes('刚才那声')`, 12000, 'EP21 Zhou Yu recognize')
      await sleep(180)
      await pressKey(client, ' ', 'Space', 32)
      await client.screenshot('qa-s6-ep21-06-zhouyu-en.png')
      await pressKey(client, ' ', 'Space', 32)

      // Beat 7: 03:14 3-node waveform alignment
      await waitUntil(client, `Boolean(document.querySelector('#po-node-list.aligned'))`, 12000, 'EP21 03:14 align')
      await sleep(220)
      await pressKey(client, ' ', 'Space', 32)
      await client.screenshot('qa-s6-ep21-07-0314-align.png')
      await pressKey(client, 'h', 'KeyH', 72)
    }

    const ep21Classic = await runFullEpisode(client, 'ep21', '4:3')
    assert.equal(ep21Classic.hasBsod, false)
    assert.equal(ep21Classic.hasTitleCard, false)
    const ep21EndDom = await client.eval(`({
      isWin98: document.querySelector('.desk')?.classList.contains('win98') || false,
      aligned: Boolean(document.querySelector('#po-node-list.aligned')),
      nodesText: document.querySelector('#po-node-list')?.textContent || ''
    })`)
    assert.equal(ep21EndDom.isWin98, true, 'EP21 结尾应停在旧邮电局 Win98 终端三轨重合画面')
    assert.equal(ep21EndDom.aligned, true, 'EP21 结尾三条波形应同步亮起重合')
    assert.match(ep21EndDom.nodesText, /2006 星河网吧.*2008 午夜电台.*2009 市医院/)
    await runFullEpisode(client, 'ep21', '16:9')
    await runFullEpisode(client, 'ep21', '9:16')

    // 6b. Season 6 EP22 verification (1999 Win98 replay, 1.00x framing, OICQ single-pass typing, trim 2 files, receipt, aligned extension records across 4:3 / 16:9 / 9:16)
    await setViewport(client, 1440, 1080)
    await navigate(client, `${baseUrl}?ep=s6e02`)
    const ep22Init = await client.eval(`(() => {
      const film = document.querySelector('#film').getBoundingClientRect();
      const po = document.querySelector('#postoffice')?.getBoundingClientRect();
      const dt = document.querySelector('#po-replay-datetime')?.textContent || '';
      const officer = document.querySelector('#po-duty-officer')?.textContent || '';
      const title = document.querySelector('#postoffice .caption b')?.textContent || '';
      return {
        url: location.search,
        aspect: document.querySelector('[aria-label="选择画幅"]')?.value || '',
        isWin98: document.querySelector('.desk')?.classList.contains('win98') || false,
        title,
        dt,
        officer,
        poInFilm: Boolean(po && po.left >= film.left && po.right <= film.right + 1 && po.bottom <= film.bottom + 1)
      };
    })()`)
    assert.match(ep22Init.url, /ep=ep22/, '别名 ?ep=s6e02 应自动解析为 ep22')
    assert.equal(ep22Init.aspect, 'classic', 'EP22 默认应以 4:3 打开')
    assert.equal(ep22Init.isWin98, true, 'EP22 开场应直接进入旧邮电局 Win98 终端')
    assert.match(ep22Init.title, /第 17 路转报席/)
    assert.match(ep22Init.dt, /1999年3月13日.*07:43/)
    assert.match(ep22Init.officer, /沈砚（渡口值班员）/)
    assert.equal(ep22Init.poInFilm, true)

    if (saveShots) {
      await setSelectValue(client, '播放倍速', '4')
      await pressKey(client, 'h', 'KeyH', 72)
      await pressKey(client, 'r', 'KeyR', 82)

      // Shot 1: Scene 1 duty & dialogue
      await waitUntil(client, `(document.querySelector('#po-caption')?.textContent || '').includes('别转给我爸')`, 8000, 'EP22 S1 dialogue')
      await sleep(140)
      await pressKey(client, ' ', 'Space', 32)
      await client.screenshot('qa-s6-ep22-01-duty-1999.png')
      await pressKey(client, ' ', 'Space', 32)

      // Shot 2: Scene 2 past 00:04 with full sentence and breath tag
      await waitUntil(client, `(document.querySelector('#po-caption')?.textContent || '').includes('安顿好了自己打来')`, 10000, 'EP22 S2 full')
      await sleep(140)
      await pressKey(client, ' ', 'Space', 32)
      await client.screenshot('qa-s6-ep22-02-full-wave.png')
      await pressKey(client, ' ', 'Space', 32)

      // Shot 3: Scene 3 OICQ 99b single-pass chat + Chen reply
      await waitUntil(client, `Boolean(document.querySelector('#chat:not([hidden])')) && (document.querySelector('#chat')?.textContent || '').includes('那就连后头也放给她听')`, 12000, 'EP22 S3 OICQ')
      await sleep(160)
      await pressKey(client, ' ', 'Space', 32)
      await client.screenshot('qa-s6-ep22-03-oicq-99b.png')
      await pressKey(client, ' ', 'Space', 32)

      // Shot 4: Scene 4 trim cut, 0.2s rain gap, padded to 8s, 2 files saved
      await waitUntil(client, `(document.querySelector('#po-file-list')?.textContent || '').includes('给家里.wav') && (document.querySelector('#po-file-list')?.textContent || '').includes('宁宁原话.wav')`, 12000, 'EP22 S4 two files')
      await sleep(160)
      await pressKey(client, ' ', 'Space', 32)
      await client.screenshot('qa-s6-ep22-04-trim-files.png')
      await pressKey(client, ' ', 'Space', 32)

      // Shot 5: Scene 5 receipt signed "签认人 沈砚" beside quote, gray auto-takeover, saved
      await waitUntil(client, `Boolean(document.querySelector('#po-receipt-saved'))`, 12000, 'EP22 S5 receipt saved')
      await sleep(220)
      await pressKey(client, ' ', 'Space', 32)
      const receiptDom = await client.eval(`({
        sign: document.querySelector('#po-sign-value')?.textContent || '',
        quote: document.querySelector('#po-girl-quote')?.textContent || '',
        autoTakeover: document.querySelector('#po-auto-takeover')?.textContent || '',
        scale: document.querySelector('.world')?.style.transform || ''
      })`)
      assert.match(receiptDom.sign, /签认人\s*沈砚/)
      assert.match(receiptDom.quote, /先别告诉他我在哪儿/)
      assert.match(receiptDom.autoTakeover, /自动接管/)
      assert.match(receiptDom.scale, /scale\(1\)/, 'EP22 回执幕应保持 1.00x 原景')
      await client.screenshot('qa-s6-ep22-05-receipt-4x3.png')
      await pressKey(client, ' ', 'Space', 32)

      // Shot 6: Scene 6 next-day 03:14 delivery + aligned records + 41 plays
      await waitUntil(client, `Boolean(document.querySelector('#po-playcount-line'))`, 12000, 'EP22 S6 delivery 41x')
      await sleep(180)
      await pressKey(client, ' ', 'Space', 32)
      await client.screenshot('qa-s6-ep22-06-delivery-4x3.png')
      await pressKey(client, 'h', 'KeyH', 72)
    }

    // Verify EP22 full playthrough + signature bar & aligned time columns across 4:3, 16:9, and 9:16
    for (const asp of ['4:3', '16:9', '9:16']) {
      const ep22End = await runFullEpisode(client, 'ep22', asp)
      assert.equal(ep22End.hasBsod, false)
      assert.equal(ep22End.hasTitleCard, false)
      const aligned = await client.eval(`(() => {
        const film = document.querySelector('#film').getBoundingClientRect();
        const r1 = document.querySelector('#po-ext-row-1');
        const r2 = document.querySelector('#po-ext-row-2');
        const c1 = r1 ? [...r1.querySelectorAll('code')].map(el => el.getBoundingClientRect()) : [];
        const c2 = r2 ? [...r2.querySelectorAll('code')].map(el => el.getBoundingClientRect()) : [];
        const pc = document.querySelector('#po-playcount-line')?.getBoundingClientRect();
        const port = document.querySelector('.po-port')?.textContent || '';
        return {
          r1Text: r1?.textContent || '',
          r2Text: r2?.textContent || '',
          pcText: document.querySelector('#po-playcount-line')?.textContent || '',
          port,
          dateAligned: c1[0] && c2[0] ? Math.abs(c1[0].left - c2[0].left) <= 1 : false,
          timeAligned: c1[1] && c2[1] ? Math.abs(c1[1].left - c2[1].left) <= 1 : false,
          noWrapDate: c1[0] && c2[0] ? c1[0].height < 36 && c2[0].height < 36 : false,
          noWrapTime: c1[1] && c2[1] ? c1[1].height < 36 && c2[1].height < 36 : false,
          inFilm: Boolean(r1 && r2 && pc && r1.getBoundingClientRect().right <= film.right + 1 && pc.bottom <= film.bottom + 1)
        };
      })()`)
      assert.match(aligned.r1Text, /1999-03-13.*06:50.*床旁电话已拆/, `EP22 ${asp} 第 1 条分机记录缺失`)
      assert.match(aligned.r2Text, /1999-03-13.*07:43.*收到来话/, `EP22 ${asp} 第 2 条分机记录缺失`)
      assert.match(aligned.pcText, /给家里\.wav.*完整播放 41 次/, `EP22 ${asp} 41 次播放记录缺失`)
      assert.match(aligned.port, /1999-03-14/, `EP22 ${asp} 菜单栏日期应同步翻到 1999-03-14`)
      assert.equal(aligned.dateAligned, true, `EP22 ${asp} 两条记录日期列应严格对齐`)
      assert.equal(aligned.timeAligned, true, `EP22 ${asp} 两条记录时间列应严格对齐`)
      assert.equal(aligned.noWrapDate, true, `EP22 ${asp} 日期列不应换行`)
      assert.equal(aligned.noWrapTime, true, `EP22 ${asp} 时间列不应换行`)
      assert.equal(aligned.inFilm, true, `EP22 ${asp} 分机记录与播放行不应溢出画幅`)

      // Also check Scene 5 receipt signature bar geometry in 16:9 and 9:16
      if (asp !== '4:3') {
        const slug = asp === '16:9' ? '16x9' : '9x16'
        if (saveShots) {
          await pressKey(client, 'h', 'KeyH', 72)
          await sleep(100)
          await client.screenshot(`qa-s6-ep22-delivery-${slug}.png`)
          await pressKey(client, 'h', 'KeyH', 72)
        }
        await setSelectValue(client, '选择幕', '4')
        await sleep(140)
        await setSelectValue(client, '播放倍速', '4')
        await pressKey(client, ' ', 'Space', 32)
        await waitUntil(client, `Boolean(document.querySelector('#po-receipt-saved'))`, 10000, `EP22 ${asp} S5 receipt`)
        await sleep(220)
        await pressKey(client, ' ', 'Space', 32)
        const sigBox = await client.eval(`(() => {
          const film = document.querySelector('#film').getBoundingClientRect();
          const bar = document.querySelector('#po-sign-bar')?.getBoundingClientRect();
          const val = document.querySelector('#po-sign-value')?.getBoundingClientRect();
          const p = document.querySelector('#po-radio-proxy')?.getBoundingClientRect();
          const s = document.querySelector('#po-radio-self')?.getBoundingClientRect();
          return {
            text: document.querySelector('#po-sign-value')?.textContent || '',
            sideBySide: Boolean(p && s && Math.abs(p.top - s.top) <= 2 && p.right <= s.left + 2),
            sigSingleLine: Boolean(val && val.height < 42),
            inFilm: Boolean(bar && bar.left >= film.left && bar.right <= film.right + 1 && bar.bottom <= film.bottom + 1)
          };
        })()`)
        assert.match(sigBox.text, /签认人\s*沈砚/, `EP22 ${asp} 署名栏应显示签认人 沈砚`)
        assert.equal(sigBox.sideBySide, true, `EP22 ${asp} 「请代转」「本人确认」应并排显示`)
        assert.equal(sigBox.sigSingleLine, true, `EP22 ${asp} 署名栏文字不应折行`)
        assert.equal(sigBox.inFilm, true, `EP22 ${asp} 署名栏不应溢出画幅`)
        if (saveShots) {
          await pressKey(client, 'h', 'KeyH', 72)
          await sleep(100)
          await client.screenshot(`qa-s6-ep22-receipt-${slug}.png`)
          await pressKey(client, 'h', 'KeyH', 72)
        }
      }
    }

    // 6c. Season 6 EP23 verification (1999 nightwatch, fax notice, unsent draft, full-table save, dual meters, static cursor handover across 4:3 / 16:9 / 9:16)
    await setViewport(client, 1440, 1080)
    await navigate(client, `${baseUrl}?ep=s6e03`)
    const ep23Init = await client.eval(`(() => {
      const film = document.querySelector('#film').getBoundingClientRect();
      const po = document.querySelector('#postoffice')?.getBoundingClientRect();
      return {
        url: location.search,
        aspect: document.querySelector('[aria-label="选择画幅"]')?.value || '',
        isWin98: document.querySelector('.desk')?.classList.contains('win98') || false,
        playcount: document.querySelector('#po-playcount-line')?.textContent || '',
        poInFilm: Boolean(po && po.left >= film.left && po.right <= film.right + 1 && po.bottom <= film.bottom + 1)
      };
    })()`)
    assert.match(ep23Init.url, /ep=ep23/, '别名 ?ep=s6e03 应自动解析为 ep23')
    assert.equal(ep23Init.aspect, 'classic', 'EP23 默认应以 4:3 打开')
    assert.equal(ep23Init.isWin98, true, 'EP23 应使用 Windows 98 界面')
    assert.match(ep23Init.playcount, /完整播放 41 次/, 'EP23 首帧应承接 EP22 结尾 41 次汇总页面')
    assert.equal(ep23Init.poInFilm, true)

    if (saveShots) {
      await setSelectValue(client, '播放倍速', '4')
      await pressKey(client, 'h', 'KeyH', 72)
      await pressKey(client, 'r', 'KeyR', 82)

      // Act 1: 03:11 loop closed & hospital fax notice
      await waitUntil(client, `Boolean(document.querySelector('#po-fax-notice')) && (document.querySelector('#po-btn-loop')?.getAttribute('aria-pressed') === 'false')`, 10000, 'EP23 S1 fax notice')
      await sleep(320)
      await pressKey(client, ' ', 'Space', 32)
      const faxDom = await client.eval(`({
        clock: document.querySelector('#clock')?.textContent || '',
        count: document.querySelector('#po-loop-count')?.textContent || '',
        fax: document.querySelector('#po-fax-notice')?.textContent || '',
        scale: document.querySelector('.world')?.style.transform || ''
      })`)
      assert.equal(faxDom.clock, '03:11')
      assert.match(faxDom.count, /41/)
      assert.match(faxDom.fax, /0714-314017.*1999-03-13 06:47.*沈砚/)
      assert.match(faxDom.scale, /scale\(1\)/, 'EP23 传真通知单应保持 1.00x 原景')
      await client.screenshot('qa-s6-ep23-01-fax-notice.png')
      await pressKey(client, ' ', 'Space', 32)

      // Act 2: 03:12 unsent "妈走了" in 宁宁（女儿） chat draft
      await waitUntil(client, `Boolean(document.querySelector('#chat:not([hidden])')) && (document.querySelector('#draft')?.value || '') === '妈走了'`, 12000, 'EP23 S2 unsent draft')
      await sleep(180)
      await pressKey(client, ' ', 'Space', 32)
      const draftDom = await client.eval(`({
        head: document.querySelector('#chat .chat-head')?.textContent || '',
        draft: document.querySelector('#draft')?.value || ''
      })`)
      assert.match(draftDom.head, /宁宁（女儿）/)
      assert.equal(draftDom.draft, '妈走了')
      await client.screenshot('qa-s6-ep23-02-unsent-draft.png')
      await pressKey(client, ' ', 'Space', 32)

      // Act 3: 03:13 full 5-row trial table persisted + Chen toast
      await waitUntil(client, `document.querySelectorAll('#po-trial-table tr.persisted-row').length === 5`, 14000, 'EP23 S3 full table persisted')
      await sleep(140)
      await pressKey(client, ' ', 'Space', 32)
      const trialDom = await client.eval(`({
        rows: document.querySelectorAll('#po-trial-table tr.persisted-row').length,
        toast: document.querySelector('#oicq-toast')?.textContent || '',
        tableText: document.querySelector('#po-trial-table')?.textContent || ''
      })`)
      assert.equal(trialDom.rows, 5, '保存整张试验表后 5 条分机记录均应被写入断电保留')
      assert.match(trialDom.toast, /那别人的电话没接，也算接了/)
      assert.match(trialDom.tableText, /沿用上次有效应答/)
      await client.screenshot('qa-s6-ep23-03-trial-all.png')
      await pressKey(client, ' ', 'Space', 32)

      // Act 4: full-load LED lit, room reply "接到了。", BOTH meters flat at 0, mic 未接入
      await waitUntil(client, `(document.querySelector('#stage-sub')?.textContent || '').includes('沈砚（轻吸一口气）')`, 12000, 'EP23 S4 room answer')
      await sleep(120)
      await pressKey(client, ' ', 'Space', 32)
      const act4Dom = await client.eval(`(() => {
        const ptr = document.querySelector('.ghost.hand')?.getBoundingClientRect();
        return {
          ledLit: Boolean(document.querySelector('#po-load-led.lit')),
          micStatus: document.querySelector('#po-mic-status')?.textContent || '',
          micLevel: Number(document.querySelector('#po-meter-mic .po-vu-track')?.dataset.level || 0),
          lineLevel: Number(document.querySelector('#po-meter-line .po-vu-track')?.dataset.level || 0),
          micLit: document.querySelectorAll('#po-meter-mic .po-vu-seg.on').length,
          lineLit: document.querySelectorAll('#po-meter-line .po-vu-seg.on').length,
          ptrX: ptr ? Math.round(ptr.left * 10) / 10 : -1,
          ptrY: ptr ? Math.round(ptr.top * 10) / 10 : -1
        };
      })()`)
      assert.equal(act4Dom.ledLit, true)
      assert.match(act4Dom.micStatus, /未接入/)
      assert.equal(act4Dom.micLevel, 0, '第一次回答时话筒输入电平应为 0')
      assert.equal(act4Dom.lineLevel, 0, '第一次回答时线路回放电平应为 0')
      assert.equal(act4Dom.micLit, 0)
      assert.equal(act4Dom.lineLit, 0)
      await client.screenshot('qa-s6-ep23-04-meters-room.png')
      await pressKey(client, ' ', 'Space', 32)

      // Act 5: 03:14 phone replay, ONLY line meter jumps while mic stays 0 & 未接入
      await waitUntil(client, `Number(document.querySelector('#po-meter-line .po-vu-track')?.dataset.level || 0) >= 20`, 12000, 'EP23 S5 line meter active')
      await pressKey(client, ' ', 'Space', 32)
      const act5Dom = await client.eval(`(() => {
        const ptr = document.querySelector('.ghost.hand')?.getBoundingClientRect();
        return {
          clock: document.querySelector('#clock')?.textContent || '',
          sub: document.querySelector('#stage-sub')?.textContent || '',
          micStatus: document.querySelector('#po-mic-status')?.textContent || '',
          micLevel: Number(document.querySelector('#po-meter-mic .po-vu-track')?.dataset.level || 0),
          lineLevel: Number(document.querySelector('#po-meter-line .po-vu-track')?.dataset.level || 0),
          micLit: document.querySelectorAll('#po-meter-mic .po-vu-seg.on').length,
          lineLit: document.querySelectorAll('#po-meter-line .po-vu-seg.on').length,
          hostLog: document.querySelector('#po-host-log')?.textContent || '',
          ptrX: ptr ? Math.round(ptr.left * 10) / 10 : -1,
          ptrY: ptr ? Math.round(ptr.top * 10) / 10 : -1
        };
      })()`)
      assert.equal(act5Dom.clock, '03:14')
      assert.equal(act5Dom.sub.includes('沈砚'), false, '第二次听筒回答不应标明说话人是谁')
      assert.match(act5Dom.micStatus, /未接入/)
      assert.equal(act5Dom.micLevel, 0, '第二次回答时话筒输入电平依旧应为 0')
      assert.equal(act5Dom.micLit, 0)
      assert.ok(act5Dom.lineLevel >= 20 && act5Dom.lineLit >= 3, '第二次回答时线路回放电平表应明显跳动')
      assert.match(act5Dom.hostLog, /试验表临时数据：已复原.*断电保留/)
      assert.equal(act5Dom.ptrX, act4Dom.ptrX, '第 5 幕白鼠标 X 坐标应完全静止')
      assert.equal(act5Dom.ptrY, act4Dom.ptrY, '第 5 幕白鼠标 Y 坐标应完全静止')
      await client.screenshot('qa-s6-ep23-05-meters-phone.png')
      await pressKey(client, ' ', 'Space', 32)

      // Act 6: handover chat with motionless mouse & signature simultaneously visible
      await waitUntil(client, `(document.querySelector('#chat')?.textContent || '').includes('这边我值')`, 12000, 'EP23 S6 handover message')
      await sleep(200)
      await pressKey(client, ' ', 'Space', 32)
      const act6Dom = await client.eval(`(() => {
        const ptr = document.querySelector('.ghost.hand')?.getBoundingClientRect();
        const chat = document.querySelector('#chat')?.getBoundingClientRect();
        return {
          ptrX: ptr ? Math.round(ptr.left * 10) / 10 : -1,
          ptrY: ptr ? Math.round(ptr.top * 10) / 10 : -1,
          ptrClearOfChat: Boolean(ptr && chat && (ptr.left >= chat.right || ptr.bottom <= chat.top)),
          chatText: document.querySelector('#chat')?.textContent || ''
        };
      })()`)
      assert.equal(act6Dom.ptrX, act4Dom.ptrX, '第 6 幕片尾白鼠标 X 坐标应保持完全静止')
      assert.equal(act6Dom.ptrY, act4Dom.ptrY, '第 6 幕片尾白鼠标 Y 坐标应保持完全静止')
      assert.equal(act6Dom.ptrClearOfChat, true, '第 6 幕静止鼠标不应被聊天窗口遮挡')
      assert.match(act6Dom.chatText, /陈老师（陈建国）.*老沈，我来换你。/)
      assert.match(act6Dom.chatText, /沈砚（渡口值班员）.*这边我值。你把门关好。/)
      await client.screenshot('qa-s6-ep23-06-handover-4x3.png')
      await pressKey(client, 'h', 'KeyH', 72)
    }

    // Verify EP23 full playthrough and non-overlapping geometry across 4:3, 16:9, and 9:16
    for (const asp of ['4:3', '16:9', '9:16']) {
      const ep23End = await runFullEpisode(client, 'ep23', asp)
      assert.equal(ep23End.hasBsod, false)
      assert.equal(ep23End.hasTitleCard, false)
      assert.match(ep23End.chatLog, /老沈，我来换你。/)
      assert.match(ep23End.chatLog, /沈砚（渡口值班员）/)
      assert.match(ep23End.chatLog, /这边我值。你把门关好。/)
      const endGeom = await client.eval(`(() => {
        const film = document.querySelector('#film').getBoundingClientRect();
        const chat = document.querySelector('#chat')?.getBoundingClientRect();
        const po = document.querySelector('#postoffice')?.getBoundingClientRect();
        const ptr = document.querySelector('.ghost.hand')?.getBoundingClientRect();
        const clock = document.querySelector('#clock')?.getBoundingClientRect();
        const mic = document.querySelector('#po-meter-mic .po-vu-track')?.getBoundingClientRect();
        const line = document.querySelector('#po-meter-line .po-vu-track')?.getBoundingClientRect();
        const log = document.querySelector('#po-host-log')?.getBoundingClientRect();
        const scale = document.querySelector('.world')?.style.transform || '';
        return {
          scale,
          chatInFilm: Boolean(chat && chat.left >= film.left && chat.right <= film.right + 1 && chat.bottom <= film.bottom + 1),
          poInFilm: Boolean(po && po.left >= film.left && po.right <= film.right + 1 && po.bottom <= film.bottom + 1),
          ptrInFilm: Boolean(ptr && ptr.left >= film.left && ptr.right <= film.right + 1 && ptr.bottom <= film.bottom + 1),
          ptrClearOfChat: Boolean(ptr && chat && (ptr.left >= chat.right || ptr.bottom <= chat.top)),
          metersSideBySide: Boolean(mic && line && Math.abs(mic.top - line.top) <= 2 && mic.right <= line.left + 2),
          metersClearOfLog: Boolean(mic && line && log && mic.bottom <= log.top + 1 && line.bottom <= log.top + 1),
          clockInFilm: Boolean(clock && clock.right <= film.right + 1 && clock.bottom <= film.bottom + 1)
        };
      })()`)
      assert.match(endGeom.scale, /scale\(1\)/, `EP23 ${asp} 全片应保持 1.00x 原景`)
      assert.equal(endGeom.chatInFilm, true, `EP23 ${asp} 结尾聊天窗不应溢出画幅`)
      assert.equal(endGeom.poInFilm, true, `EP23 ${asp} 终端窗不应溢出画幅`)
      assert.equal(endGeom.ptrInFilm, true, `EP23 ${asp} 静止鼠标应落在画幅内`)
      assert.equal(endGeom.ptrClearOfChat, true, `EP23 ${asp} 静止鼠标不应被聊天窗遮挡`)
      assert.equal(endGeom.metersSideBySide, true, `EP23 ${asp} 两根电平表应并排显示`)
      assert.equal(endGeom.metersClearOfLog, true, `EP23 ${asp} 电平表不应与下方链路日志重叠`)
      assert.equal(endGeom.clockInFilm, true, `EP23 ${asp} 任务栏时钟应完整可见`)
      if (saveShots && asp !== '4:3') {
        const slug = asp === '16:9' ? '16x9' : '9x16'
        await pressKey(client, 'h', 'KeyH', 72)
        await sleep(100)
        await client.screenshot(`qa-s6-ep23-handover-${slug}.png`)
        await pressKey(client, 'h', 'KeyH', 72)
      }
    }

    // 7. Standalone file:// HTML smoke check in 4:3 default + 16:9/9:16 switching across all 6 seasons
    const previewFile = resolve(root, 'outputs/0314-Preview.html')
    assert.ok(existsSync(previewFile), 'outputs/0314-Preview.html 不存在，请先运行 npm run build:all')
    await setViewport(client, 1440, 1080)
    await navigate(client, pathToFileURL(previewFile).href)
    const standaloneEp01 = await client.eval(`({
      counter: document.querySelector('.counter')?.textContent,
      aspect: document.querySelector('[aria-label="选择画幅"]')?.value || '',
      filmW: document.querySelector('#film')?.offsetWidth || 0,
      filmH: document.querySelector('#film')?.offsetHeight || 0,
      epCount: document.querySelectorAll('[aria-label="选择剧集"] option').length,
      imagesOk: [...document.querySelectorAll('img')].every(img => img.complete && img.naturalWidth > 0),
      fault: document.querySelector('[role="alert"]')?.textContent || ''
    })`)
    assert.equal(standaloneEp01.counter, '00:00 / 01:00')
    assert.equal(standaloneEp01.aspect, 'classic', '离线单页默认画幅应为 4:3')
    assert.equal(standaloneEp01.filmW, 1440)
    assert.equal(standaloneEp01.filmH, 1080)
    assert.equal(standaloneEp01.epCount, 23)
    assert.equal(standaloneEp01.imagesOk, true)
    assert.equal(standaloneEp01.fault, '')

    for (const nextAspect of ['wide', 'tall', 'classic']) {
      await setSelectValue(client, '选择画幅', nextAspect)
      await sleep(120)
      assert.equal(await client.eval(`document.querySelector('.desk')?.classList.contains('${nextAspect}')`), true)
    }

    for (const target of ['ep05', 'ep09', 'ep13', 'ep17', 'ep20', 'ep21', 'ep22', 'ep23']) {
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
      `E2E PASS: All 6 Seasons (scope=${scope}, default 4:3 1024x768/1440x1080 + 16:9/9:16 + S6 EP21 XP->Win98/Parcel56/DualEar/Align + standalone file:// OK), 0 console/page errors.`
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
