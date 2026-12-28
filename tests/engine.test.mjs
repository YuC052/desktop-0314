import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const root = fileURLToPath(new URL('..', import.meta.url))

async function loadTsModules() {
  const entry = `
    export { Clock, Cut } from './src/engine/clock.ts'
    export { AudioBus } from './src/audio/AudioBus.ts'
    export { strokes } from './src/engine/ime.ts'
    export { Store } from './src/engine/store.ts'
    export { validateShow, estimateActionMs, estimateSceneMs, collectScriptSelectors } from './src/engine/validate.ts'
    export { demo } from './src/scripts/demo.ts'
    export { episodes, findEpisode } from './src/scripts/episodes/index.ts'
  `
  const result = await build({
    stdin: { contents: entry, resolveDir: root, loader: 'ts' },
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'neutral',
    target: 'es2022'
  })
  const code = result.outputFiles[0].text
  const dataUrl = 'data:text/javascript;base64,' + Buffer.from(code, 'utf8').toString('base64')
  return import(dataUrl)
}

const mod = await loadTsModules()

test('all registered episodes pass static preflight validation with exact 60s budget', () => {
  assert.equal(mod.episodes.length, 4, '第一季应注册完整 4 集剧本 (EP01-EP04)')
  for (const ep of mod.episodes) {
    const issues = mod.validateShow(ep.show)
    assert.deepEqual(issues, [], `${ep.code} 存在预检问题: ${JSON.stringify(issues)}`)
    const total = ep.show.scenes.reduce((sum, s) => sum + s.duration, 0)
    assert.equal(total, 60000, `${ep.code} 总时长应为 60000ms`)
    for (const scene of ep.show.scenes) {
      const used = mod.estimateSceneMs(scene)
      assert.ok(used <= scene.duration, `${ep.code} ${scene.title} exceeded duration (${used} > ${scene.duration})`)
    }
  }
  const ep01Selectors = mod.collectScriptSelectors(mod.findEpisode('ep01').show)
  assert.ok(ep01Selectors.includes('#friend-rain'))
  assert.ok(ep01Selectors.includes('#draft'))
  assert.ok(ep01Selectors.includes('#clock'))

  const ep02Selectors = mod.collectScriptSelectors(mod.findEpisode('ep02').show)
  assert.ok(ep02Selectors.includes('#visitor-eerie'))
  assert.ok(ep02Selectors.includes('#shortcut-notepad'))
  assert.ok(ep02Selectors.includes('#qzone-photo'))
  assert.ok(ep02Selectors.includes('#send'))

  const ep03Selectors = mod.collectScriptSelectors(mod.findEpisode('ep03').show)
  assert.ok(ep03Selectors.includes('#cmd'))
  assert.ok(ep03Selectors.includes('#player'))
  assert.ok(ep03Selectors.includes('#friend-ip'))

  const ep04Selectors = mod.collectScriptSelectors(mod.findEpisode('ep04').show)
  assert.ok(ep04Selectors.includes('#ie .news h2'))
  assert.ok(ep04Selectors.includes('#notepad'))
  assert.ok(ep04Selectors.includes('#cmd'))
})

test('findEpisode resolves by id, code, case-insensitively, and falls back safely', () => {
  assert.equal(mod.findEpisode().id, 'ep01')
  assert.equal(mod.findEpisode('ep02').id, 'ep02')
  assert.equal(mod.findEpisode('EP03').id, 'ep03')
  assert.equal(mod.findEpisode('ep04').id, 'ep04')
  assert.equal(mod.findEpisode('  Ep01 ').id, 'ep01')
  assert.equal(mod.findEpisode('non-existent').id, 'ep01')
})

test('validateShow flags duration overflow, unknown friend, invalid IME pick, empty hijack selector, and unknown sound', () => {
  const broken = structuredClone(mod.demo)
  broken.scenes[0].duration = 100
  broken.scenes[1].actions.push(['chat', 'ghost-user'])
  broken.scenes[2].actions.push(['hijack', '   ', 200])
  broken.scenes[3].actions.push(['type', [{ spell: 'ni', words: ['你'], pick: 4 }]])
  broken.scenes[4].actions.push(['sound', 'phantom-sfx'])

  const issues = mod.validateShow(broken)
  const msgs = issues.map(i => i.message).join('\n')
  assert.match(msgs, /超出幕长/)
  assert.match(msgs, /聊天对象不存在: ghost-user/)
  assert.match(msgs, /动作 hijack 缺少有效的 DOM 选择器/)
  assert.match(msgs, /无效的输入法候选项: ni/)
  assert.match(msgs, /未知音效标识: phantom-sfx/)

  // Verify estimateActionMs accounts for hijack, notepadType, and cmdType
  assert.equal(mod.estimateActionMs(['hijack', '#send', 750]), 750)
  assert.equal(mod.estimateActionMs(['notepadType', '03:14', 80]), 400)
  assert.equal(mod.estimateActionMs(['cmdType', 'whoami\n', 70]), 490)
})

test('strokes generates deterministic pinyin progression, erase, pause, and literal characters', () => {
  const seq = [
    ...mod.strokes([
      { spell: 'ni', words: ['你', '尼'], pick: 0, hold: 300 },
      { pause: 500 },
      { erase: 1 },
      { literal: '？' }
    ])
  ]
  assert.equal(seq[0].ime.pinyin, 'n')
  assert.deepEqual(seq[0].ime.words, [])
  assert.equal(seq[1].ime.pinyin, 'ni')
  assert.deepEqual(seq[1].ime.words, ['你', '尼'])
  assert.equal(seq[2].wait, 300)
  assert.equal(seq[3].append, '你')
  assert.equal(seq[4].wait, 500)
  assert.equal(seq[4].sound, false)
  assert.equal(seq[5].erase, true)
  assert.equal(seq[6].append, '？')
  assert.throws(() => [...mod.strokes([{ spell: 'x', words: ['啊'], pick: 3 }])], /无效的输入法候选项/)
})

test('Store.reset restores qqTab, folded groups, dialogs (error & av), overlays, notepad, and increments revision', () => {
  const ep02Show = mod.findEpisode('ep02').show
  const store = new mod.Store(ep02Show, 'wide')
  assert.equal(store.get().qqTab, 0)
  assert.equal(store.get().revision, 0)
  assert.equal(store.get().web.page, 'qzone')

  store.patch({
    qqTab: 1,
    folded: [true, false, false, false],
    blackout: true,
    hijacked: true,
    bsod: { code: '0x00000314', file: 'X.SYS', lines: ['test'] },
    titlecard: { title: 'card' },
    notepad: { file: 'custom.txt', text: 'mutated', typing: true },
    cmd: { text: 'C:\\>mutated', typing: true }
  })
  store.error('测试错误', '内容')
  store.avAlert('杀毒警报', '拦截失败', { threat: 'Trojan.Test', file: 'C:\\a.exe' })
  store.chat('rain')
  store.patch({ draft: 'hello' })
  store.send()

  assert.equal(store.get().qqTab, 1)
  assert.equal(store.get().dialogs.length, 2)
  assert.equal(store.get().dialogs[1].kind, 'av')
  assert.equal(store.get().messages.length, 1)

  store.reset('tall')
  const after = store.get()
  assert.equal(after.aspect, 'tall')
  assert.equal(after.qqTab, 0)
  assert.equal(after.folded[0], false)
  assert.equal(after.dialogs.length, 0)
  assert.equal(after.messages.length, 0)
  assert.equal(after.blackout, false)
  assert.equal(after.bsod, null)
  assert.equal(after.titlecard, null)
  assert.equal(after.hijacked, false)
  assert.equal(after.notepad.typing, false)
  assert.equal(after.notepad.file, '上机记录.txt')
  assert.equal(after.cmd.typing, false)
  assert.match(after.cmd.text, /Microsoft Windows XP/)
  assert.equal(after.revision, 1)
})

test('Clock handles skip fast-forward and rejects cancelled jobs with Cut', async () => {
  const clock = new mod.Clock()
  clock.skip = true
  let sampled = 0
  await clock.tween(450, p => {
    sampled = p
  })
  assert.equal(sampled, 1)
  assert.equal(clock.cursor, 450)
  assert.equal(clock.now, 450)

  clock.skip = false
  const pending = clock.wait(1000)
  clock.clear()
  await assert.rejects(pending, err => err instanceof mod.Cut)
  assert.equal(clock.now, 0)
  assert.equal(clock.cursor, 0)
})

test('Clock manual step mode advances deterministically and honors dropFrames + forceFlush', async () => {
  const clock = new mod.Clock()
  clock.manual = true
  clock.play(true)
  const samples = []
  let resolved = false
  const job = clock.tween(100, p => samples.push(Math.round(p * 100))).then(() => {
    resolved = true
  })
  clock.step(50)
  assert.equal(clock.now, 50)
  assert.equal(resolved, false)
  clock.dropFrames = true
  clock.step(50, false)
  assert.equal(clock.now, 50, 'Glitch 3 丢帧模式未满 128ms 时应保持定格')
  clock.step(0, true)
  await job
  assert.equal(clock.now, 100)
  assert.equal(resolved, true)
  assert.equal(samples[samples.length - 1], 100)
})

test('AudioBus capture mode records exact oneshot cues and tape segments without losing cues on clear', () => {
  const bus = new mod.AudioBus()
  bus.setCapture(true)
  bus.transport(true, 1)
  bus.tape(true, false, 0, 0)
  bus.play('qq', false, 1250)
  bus.tape(true, true, 4.2, 4200)
  bus.play('bsod', false, 6000)
  bus.clear(6500)

  const rec = bus.getRecording()
  assert.equal(rec.oneshots.length, 2)
  assert.deepEqual(rec.oneshots[0], { timeMs: 1250, name: 'qq' })
  assert.deepEqual(rec.oneshots[1], { timeMs: 6000, name: 'bsod' })
  assert.equal(rec.tapeSegments.length, 2)
  assert.equal(rec.tapeSegments[0].stuck, false)
  assert.equal(rec.tapeSegments[0].endMs, 4200)
  assert.equal(rec.tapeSegments[1].stuck, true)
  assert.equal(rec.tapeSegments[1].startMs, 4200)
  assert.equal(rec.tapeSegments[1].endMs, 6500)

  bus.resetRecording()
  assert.equal(bus.getRecording().oneshots.length, 0)
  assert.equal(bus.getRecording().tapeSegments.length, 0)
})

test('offline bundle exists and contains zero hardcoded machine paths', () => {
  for (const rel of ['offline/index.html', 'offline/stage.js', 'offline/stage.css']) {
    const full = resolve(root, rel)
    assert.ok(existsSync(full), `Missing ${rel}`)
  }
  const bundle = readFileSync(resolve(root, 'offline/stage.js'), 'utf8')
  assert.doesNotMatch(bundle, /codex-runtimes|C:\\\\Users\\\\/i)
})
