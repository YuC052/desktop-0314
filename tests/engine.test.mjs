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
    export { AudioBus, synthSoundSamples } from './src/audio/AudioBus.ts'
    export { strokes } from './src/engine/ime.ts'
    export { Store } from './src/engine/store.ts'
    export { sizes, layout, barHeight } from './src/engine/layout.ts'
    export { validateShow, estimateActionMs, estimateSceneMs, collectScriptSelectors } from './src/engine/validate.ts'
    export { demo } from './src/scripts/demo.ts'
    export { episodes, seasons, findEpisode } from './src/scripts/episodes/index.ts'
    export { CHARACTERS } from './src/profiles/characters.ts'
    export { createZhouyuProfile } from './src/profiles/zhouyu.ts'
    export { createXuyanProfile } from './src/profiles/xuyan.ts'
    export { createSuheProfile } from './src/profiles/suhe.ts'
    export { createLuchenProfile } from './src/profiles/luchen.ts'
    export { createStationPublicProfile, createHospitalPublicProfile } from './src/profiles/publicPcs.ts'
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

test('all 23 registered episodes across Seasons 1-6 pass static preflight validation with exact 60s budget', () => {
  assert.equal(mod.episodes.length, 23, '应注册完整六季共 23 集剧本 (EP01-EP23)')
  assert.equal(mod.seasons.length, 6, '应注册 6 个季分组 (S1-S6)')
  assert.deepEqual(mod.seasons.map(s => s.episodes.length), [4, 4, 4, 4, 4, 3])

  for (const ep of mod.episodes) {
    const issues = mod.validateShow(ep.show)
    assert.deepEqual(issues, [], `${ep.code} 存在预检问题: ${JSON.stringify(issues)}`)
    assert.equal(ep.show.scenes.length, 6, `${ep.code} 应包含 6 幕`)
    const total = ep.show.scenes.reduce((sum, s) => sum + s.duration, 0)
    assert.equal(total, 60000, `${ep.code} 总时长应为 60000ms`)
    for (const scene of ep.show.scenes) {
      const used = mod.estimateSceneMs(scene)
      assert.ok(used <= scene.duration, `${ep.code} ${scene.title} exceeded duration (${used} > ${scene.duration})`)
    }
  }

  // Spot-check key selectors across all five seasons
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep01').show).includes('#friend-rain'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep02').show).includes('#visitor-eerie'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep03').show).includes('#cmd'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep04').show).includes('#notepad'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep05').show).includes('#lan'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep05').show).includes('#mail'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep07').show).includes('#visitor-eerie'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep08').show).includes('#cmd'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep09').show).includes('#radio-post-1'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep09').show).includes('#radio-photo'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep11').show).includes('#cmd'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep12').show).includes('#radio-post-1'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep13').show).includes('#ty-photo'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep13').show).includes('#shortcut-his'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep13').show).includes('#his-evidence-btn'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep14').show).includes('#his-detail'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep15').show).includes('#cmd'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep16').show).includes('#his'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep17').show).includes('#station-print-queue'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep18').show).includes('#station-audio'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep19').show).includes('#shortcut-suhe-folder'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep20').show).includes('#shortcut-linmo-folder'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep20').show).includes('#station-confirm-all'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep21').show).includes('#parcel-earliest'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep21').show).includes('#postoffice'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep21').show).includes('#po-btn-send'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep21').show).includes('#po-btn-recv'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep22').show).includes('#po-btn-nudge-left'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep22').show).includes('#po-radio-self'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep22').show).includes('#po-btn-save'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep23').show).includes('#po-btn-loop'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep23').show).includes('#po-scope-all'))
  assert.ok(mod.collectScriptSelectors(mod.findEpisode('ep23').show).includes('#po-park-zone'))
})

test('findEpisode resolves by id, code, season aliases (s1e01-s6e03), case-insensitively, and falls back safely', () => {
  assert.equal(mod.findEpisode().id, 'ep01')
  assert.equal(mod.findEpisode('ep02').id, 'ep02')
  assert.equal(mod.findEpisode('EP03').id, 'ep03')
  assert.equal(mod.findEpisode('s1e04').id, 'ep04')
  assert.equal(mod.findEpisode('s2e01').id, 'ep05')
  assert.equal(mod.findEpisode('S2E04').id, 'ep08')
  assert.equal(mod.findEpisode('s3e01').id, 'ep09')
  assert.equal(mod.findEpisode('S3E04').id, 'ep12')
  assert.equal(mod.findEpisode('s4e01').id, 'ep13')
  assert.equal(mod.findEpisode('S4E04').id, 'ep16')
  assert.equal(mod.findEpisode('s5e01').id, 'ep17')
  assert.equal(mod.findEpisode('S5E04').id, 'ep20')
  assert.equal(mod.findEpisode('s6e01').id, 'ep21')
  assert.equal(mod.findEpisode('EP21').id, 'ep21')
  assert.equal(mod.findEpisode('s6e02').id, 'ep22')
  assert.equal(mod.findEpisode('EP22').id, 'ep22')
  assert.equal(mod.findEpisode('s6e03').id, 'ep23')
  assert.equal(mod.findEpisode('EP23').id, 'ep23')
  assert.equal(mod.findEpisode('  Ep14 ').id, 'ep14')
  assert.equal(mod.findEpisode('non-existent').id, 'ep01')
})

test('character identity registry and personal/public desktop profiles encode narrative desktop clues cleanly', () => {
  assert.equal(mod.CHARACTERS.zhouyu.remark, '周宇（听雨）')
  assert.equal(mod.CHARACTERS.xuyan.remark, '许言（零点自习室）')
  assert.equal(mod.CHARACTERS.guming.remark, '顾明（寂寞沙洲冷）')

  const zy = mod.createZhouyuProfile('2010')
  assert.equal(zy.kind, 'personal')
  assert.equal(zy.groups[0].ghostCountOffset, 1, '周宇高中同学分组应保留已删联系人幽灵计数')
  const gradMissing = zy.filesystem.folders.grad_photos.files.filter(f => f.missingThumb)
  assert.equal(gradMissing.length, 1)
  assert.match(gradMissing[0].name, /林默/)
  const linmoTicket = zy.filesystem.folders.linmo_sent.files.find(f => f.id === 'lm-ticket')
  assert.equal(linmoTicket.captureDate, '1999-03-14 03:14')

  // Verify subtle folder-reopen file size growth in Store.openFolder
  const ep20Store = new mod.Store(mod.findEpisode('ep20').show, 'wide')
  ep20Store.openFolder('new_folder_2')
  const firstSize = ep20Store.get().explorer.filesystem.folders.new_folder_2.files[0].sizeKb
  ep20Store.openFolder('new_folder_2')
  const secondSize = ep20Store.get().explorer.filesystem.folders.new_folder_2.files[0].sizeKb
  assert.equal(secondSize, firstSize + 4, '重新打开 新建文件夹 (2) 时文件大小应悄悄增加 4 KB')

  const xy = mod.createXuyanProfile('2010')
  const folderLabels = xy.shortcuts.filter(s => s.icon === 'folder').map(s => s.label)
  assert.ok(folderLabels.includes('01_二中原始资料'))
  assert.ok(folderLabels.includes('苏禾的东西'))

  const suhe = mod.createSuheProfile()
  assert.ok(suhe.shortcuts.some(s => s.label === '不要打开！！'))
  assert.ok(suhe.shortcuts.some(s => s.title?.includes('2006-08-17')))

  const luchen = mod.createLuchenProfile()
  assert.ok(luchen.shortcuts.some(s => s.label === '给妈打电话.txt'))

  const station = mod.createStationPublicProfile('xuyan', '票证室')
  assert.equal(station.kind, 'public')
  assert.ok(station.shortcuts.some(s => s.label === '扫雷'))
  assert.ok(station.shortcuts.some(s => s.notepadText?.includes('4258天')))
  const hospital = mod.createHospitalPublicProfile()
  assert.equal(hospital.kind, 'public')
  assert.ok(hospital.shortcuts.some(s => s.label === '科室聚餐名单.txt'))
})

test('validateShow flags duration overflow, unknown friend, invalid IME pick, empty hijack selector, unknown mailSelect/hisSelect, and unknown sound', () => {
  const broken = structuredClone(mod.demo)
  broken.scenes[0].duration = 100
  broken.scenes[1].actions.push(['chat', 'ghost-user'])
  broken.scenes[2].actions.push(['hijack', '   ', 200])
  broken.scenes[3].actions.push(['type', [{ spell: 'ni', words: ['你'], pick: 4 }]])
  broken.scenes[4].actions.push(['sound', 'phantom-sfx'])
  broken.scenes[5].actions.push(['mailSelect', 'missing-mail-id'])
  broken.scenes[5].actions.push(['hisSelect', 'missing-his-id'])

  const issues = mod.validateShow(broken)
  const msgs = issues.map(i => i.message).join('\n')
  assert.match(msgs, /超出幕长/)
  assert.match(msgs, /聊天对象不存在: ghost-user/)
  assert.match(msgs, /动作 hijack 缺少有效的 DOM 选择器/)
  assert.match(msgs, /无效的输入法候选项: ni/)
  assert.match(msgs, /未知音效标识: phantom-sfx/)
  assert.match(msgs, /邮件标识不存在: missing-mail-id/)
  assert.match(msgs, /病案标识不存在: missing-his-id/)

  // Verify estimateActionMs accounts for hijack, notepadType, cmdType, and hisQuery
  assert.equal(mod.estimateActionMs(['hijack', '#send', 750]), 750)
  assert.equal(mod.estimateActionMs(['notepadType', '03:14', 80]), 400)
  assert.equal(mod.estimateActionMs(['cmdType', 'whoami\n', 70]), 490)
  assert.equal(mod.estimateActionMs(['hisQuery', '1999-03-14', 66]), 660)
  assert.equal(mod.estimateActionMs(['stationPlayhead', 4, 2800]), 2800)
  assert.equal(mod.estimateActionMs(['postofficePlayhead', 4, 4000]), 4000)
})

test('EP21 encodes 56 daily parcel records, exact 8s dual-ear timing, 4s male cue, and Win98 postoffice bounds', () => {
  const ep21 = mod.findEpisode('s6e01').show
  const parcel = ep21.assets.parcel
  assert.equal(parcel.itemNote, '邮电三楼')
  assert.equal(parcel.shippedDate, '2010-11-12')
  assert.equal(parcel.totalCount, 56)
  assert.equal(parcel.records.length, 56)
  assert.equal(parcel.records[0].date, '2010-11-12')
  assert.ok(parcel.records.every(r => r.status === '收件人已代收'))

  // Scene 4 ("送出") must be exact 8000ms with throatEn triggered at exact 4000ms
  const sceneSend = ep21.scenes[3]
  assert.equal(sceneSend.duration, 8000)
  let elapsedBeforeThroat = 0
  for (const a of sceneSend.actions) {
    if (a[0] === 'sound' && a[1] === 'throatEn') break
    elapsedBeforeThroat += mod.estimateActionMs(a)
  }
  assert.equal(elapsedBeforeThroat, 4000, 'EP21 送出通道男声清嗓子应在精确第 4000ms 进入')

  // Scene 5 ("来话") must be 10000ms (2s switch incl. >=500ms silence + 8s ringback)
  const sceneRecv = ep21.scenes[4]
  assert.equal(sceneRecv.duration, 10000)
  assert.equal(sceneRecv.actions[0][0], 'wait')
  assert.ok(sceneRecv.actions[0][1] >= 500, 'EP21 换边前应保留至少半秒静音')
  let elapsedBeforeRing = 0
  for (const a of sceneRecv.actions) {
    if (a[0] === 'sound' && a[1] === 'ringback8s') break
    elapsedBeforeRing += mod.estimateActionMs(a)
  }
  assert.equal(elapsedBeforeRing, 2000, 'EP21 来话 8 秒回铃音应在换边满 2000ms 后启动')

  const classic = mod.layout('classic')
  assert.ok(classic.postoffice.x >= 94 && classic.postoffice.x + classic.postoffice.w <= 1024)
  assert.ok(classic.dialup.x + classic.dialup.w <= 1024 && classic.dialup.y + classic.dialup.h <= 768 - mod.barHeight)
})

test('EP22 enforces 1.00x framing, single-pass faster typing, pure white cursor receipt, >=4s aligned log, and audible breath removal', () => {
  const ep21 = mod.findEpisode('s6e01').show
  const ep22 = mod.findEpisode('s6e02').show
  assert.equal(ep22.initial.osTheme, 'win98')
  assert.equal(ep22.initial.clock, '07:43')
  assert.equal(ep22.assets.postoffice.recordingId, ep21.assets.postoffice.recordingId, 'EP22 应沿用 EP21 录音编号')

  const allActions = ep22.scenes.flatMap(s => s.actions)
  assert.equal(allActions.some(a => a[0] === 'focus'), false, 'EP22 应按 1.00x 原景拍摄（零推近）')
  assert.equal(allActions.some(a => a[0] === 'hijack'), false, 'EP22 仅使用白鼠标，不得触发黑鼠标夺权')
  assert.equal(allActions.some(a => a[0] === 'glitch' || a[0] === 'shake'), false, 'EP22 不得出现故障抖动')

  // Scene 3 single-pass faster typing (~3s vs ~4.4s at 1.0x), zero erase steps
  const typeActions = ep22.scenes[2].actions.filter(a => a[0] === 'type')
  assert.equal(typeActions.length, 1, 'EP22 沈砚仅打一条消息')
  const [ , steps, pace ] = typeActions[0]
  assert.equal(steps.some(st => 'erase' in st), false, 'EP22 普通对话应一遍打完无退格')
  assert.ok(pace > 0.5 && pace < 0.9, 'EP22 输入应按 pace 缩短耗时')
  const fastMs = mod.estimateActionMs(typeActions[0])
  const normalMs = mod.estimateActionMs(['type', steps, 1])
  assert.ok(fastMs >= 2400 && fastMs <= 3600, `EP22 输入耗时应落在 ~3 秒区间 (实际 ${fastMs}ms)`)
  assert.ok(fastMs < normalMs * 0.82, `加速后输入 (${fastMs}ms) 应明显短于原速 (${normalMs}ms)`)

  // Scene 5 receipt pause >= 500ms on save button before clicking + relay click
  const s5 = ep22.scenes[4].actions
  const moveSaveIdx = s5.findIndex(a => a[0] === 'move' && a[1] === '#po-btn-save')
  assert.ok(moveSaveIdx >= 0, '第 5 幕应移动至保存按钮')
  assert.equal(s5[moveSaveIdx + 1][0], 'wait')
  assert.ok(s5[moveSaveIdx + 1][1] >= 500, '鼠标应在保存按钮上停留至少半秒再按下')
  assert.equal(s5[moveSaveIdx + 2][0], 'click')
  assert.deepEqual(s5[moveSaveIdx + 3], ['sound', 'relay'])

  // Scene 6 aligned records held >= 4000ms, cursor completely motionless, ends with fan hum
  const s6 = ep22.scenes[5].actions
  assert.equal(s6.some(a => a[0] === 'move'), false, '第 6 幕结尾鼠标应停住不动')
  let elapsedBeforeRecords = 0
  for (const a of s6) {
    if (a[0] === 'postofficeUpdate' && a[1].deliveryStage === 2) break
    elapsedBeforeRecords += mod.estimateActionMs(a)
  }
  assert.ok(ep22.scenes[5].duration - elapsedBeforeRecords >= 4000, '分机两条对齐记录至少停留 4 秒')
  assert.ok(s6.some(a => a[0] === 'sound' && a[1] === 'fan'), '结尾应留机房风扇声')

  // Verify PCM audio synthesis: long version has continuous rain + breath burst; short version has 0.2s rain gap + no breath
  const rate = 22050
  const fullPcm = mod.synthSoundSamples('voiceGirlFull', rate)
  const cutPcm = mod.synthSoundSamples('voiceGirlCut', rate)
  const rms = (arr, t0, t1) => {
    const i0 = Math.floor(t0 * rate)
    const i1 = Math.min(arr.length, Math.floor(t1 * rate))
    let sum = 0
    for (let i = i0; i < i1; i++) sum += arr[i] * arr[i]
    return Math.sqrt(sum / Math.max(1, i1 - i0))
  }
  const fullRainFloor = rms(fullPcm, 3.66, 3.84)
  const cutRainGap = rms(cutPcm, 3.66, 3.86)
  const fullBreath = rms(fullPcm, 3.88, 4.30)
  const cutAfterGap = rms(cutPcm, 3.88, 4.30)
  assert.ok(fullRainFloor > 0.01, `长版雨声底噪应连续不断 (${fullRainFloor})`)
  assert.equal(cutRainGap, 0, `短版 3.66-3.86s 雨声缺口应为 0.2 秒静音 (${cutRainGap})`)
  assert.ok(fullBreath > fullRainFloor * 2.2, `长版 3.88-4.30s 应存在明显吸气声能量 (${fullBreath} vs ${fullRainFloor})`)
  assert.ok(cutAfterGap < fullBreath * 0.22, `短版对应区间吸气声应已消失 (${cutAfterGap} vs ${fullBreath})`)
})

test('EP23 enforces 1.00x framing, unsent draft, full-table persistence, independent meters, shared room/phone recording, and static-cursor handover', () => {
  const ep22 = mod.findEpisode('s6e02').show
  const ep23 = mod.findEpisode('s6e03').show
  assert.equal(ep23.initial.osTheme, 'win98')
  assert.equal(ep23.assets.postoffice.recordingId, ep22.assets.postoffice.recordingId, 'EP23 应沿用 REC-19990313-0314-17')
  assert.deepEqual(ep23.scenes.map(s => s.duration), [8000, 10000, 13000, 10000, 10000, 9000])

  const allActions = ep23.scenes.flatMap(s => s.actions)
  assert.equal(allActions.some(a => a[0] === 'focus'), false, 'EP23 应保持 1.00x 原景（零放大）')
  assert.equal(allActions.some(a => a[0] === 'hijack'), false, 'EP23 全程仅白鼠标，不得触发黑鼠标夺权')
  assert.equal(allActions.some(a => ['bsod', 'glitch', 'shake', 'titlecard', 'blackout'].includes(a[0])), false, 'EP23 不得滥用蓝屏/故障/抖动')

  // Act 1: fax notice facts & <=2s loop close
  const fax = ep23.assets.postoffice.faxNotice
  assert.equal(fax.ext, '0714-314017')
  assert.equal(fax.deathTime, '1999-03-13 06:47')
  assert.equal(fax.family, '沈砚')
  const s1 = ep23.scenes[0].actions
  const rewindIdx = s1.findIndex(a => a[0] === 'clock' && a[1] === '03:11')
  const loopOffIdx = s1.findIndex(a => a[0] === 'postofficeUpdate' && a[1].loopEnabled === false)
  assert.ok(rewindIdx >= 0 && loopOffIdx > rewindIdx)
  let loopActionMs = 0
  for (let i = rewindIdx; i < loopOffIdx; i++) loopActionMs += mod.estimateActionMs(s1[i])
  assert.ok(loopActionMs <= 2000, `关闭循环播放动作应控制在 2 秒内 (实际 ${loopActionMs}ms)`)

  // Act 2: single-pass typing "妈走了" at pace=0.72, zero erase, NEVER sent, preserved in per-friend draft
  const s2 = ep23.scenes[1].actions
  const typeActions = s2.filter(a => a[0] === 'type')
  assert.equal(typeActions.length, 1)
  assert.equal(typeActions[0][2], 0.72)
  assert.equal(typeActions[0][1].some(st => 'erase' in st), false, 'EP23 普通输入应无退格')
  assert.equal(allActions.some(a => a[0] === 'send'), false, '“妈走了”不应发送')

  // Verify Store preserves per-friend unsent draft ("妈走了") when switching back to Chen in Act 6
  const ep23Store = new mod.Store(ep23, 'classic')
  ep23Store.chat('shenning')
  ep23Store.patch({ draft: '妈走了' })
  ep23Store.chat('chen')
  assert.equal(ep23Store.get().draft, '', '切回陈老师窗口时输入框应为空')
  assert.equal(ep23Store.get().drafts.shenning, '妈走了', '宁宁草稿框中的“妈走了”应原样保留')

  // Act 3: single extension first -> full table persisted cascade 1..5
  const s3 = ep23.scenes[2].actions
  const singleIdx = s3.findIndex(a => a[0] === 'postofficeUpdate' && a[1].trialScope === 'single' && a[1].trialHintVisible)
  const allIdx = s3.findIndex(a => a[0] === 'postofficeUpdate' && a[1].trialScope === 'all')
  assert.ok(singleIdx >= 0 && allIdx > singleIdx, '应先选仅本分机出现灰字提示，再改为整张试验表')
  assert.ok(s3.some(a => a[0] === 'postofficeUpdate' && a[1].trialAffectedRows === 5), '保存后应逐行扩展至整张试验表')

  // Act 4-6: after parking white cursor at #po-park-zone, ZERO mouse moves/clicks/typing through end
  const s4 = ep23.scenes[3].actions
  const parkIdx = s4.findIndex(a => a[0] === 'move' && a[1] === '#po-park-zone')
  assert.ok(parkIdx >= 0, '第 4 幕应将白鼠标停在终端旁空白处')
  assert.deepEqual(s4[parkIdx + 1], ['pointerFreeze', true])
  const afterPark = [...s4.slice(parkIdx + 2), ...ep23.scenes[4].actions, ...ep23.scenes[5].actions]
  assert.equal(afterPark.some(a => ['move', 'click', 'hijack', 'type', 'send'].includes(a[0])), false, '第 4 幕停定后直到片尾鼠标与键盘输入均不得再动')

  // Act 4: neither meter moves during room answer; Act 5: ONLY 'line' meter moves, NEVER 'mic'
  assert.equal(s4.some(a => a[0] === 'postofficeMeter'), false, '第 4 幕房间内回答时两根电平表均不应跳动')
  const s5Meters = ep23.scenes[4].actions.filter(a => a[0] === 'postofficeMeter')
  assert.ok(s5Meters.length >= 4, '第 5 幕听筒回放时线路回放电平表应跳动')
  assert.equal(s5Meters.every(a => a[1] === 'line'), true, '第 5 幕仅允许线路回放表跳动，话筒输入必须为零')

  // Act 6: silentMessage with zero typing/key sounds, >=3s fan hum tail
  const s6 = ep23.scenes[5].actions
  const silentIdx = s6.findIndex(a => a[0] === 'silentMessage' && a[1].from === 'me' && a[1].text.includes('这边我值'))
  assert.ok(silentIdx >= 0, '第 6 幕应以无输入过程的方式出现本机发送消息')
  assert.equal(s6.some(a => a[0] === 'sound' && (a[1] === 'key' || a[1] === 'click')), false)
  let elapsedBeforeFan = 0
  for (const a of s6) {
    if (a[0] === 'sound' && a[1] === 'fan') break
    elapsedBeforeFan += mod.estimateActionMs(a)
  }
  assert.ok(ep23.scenes[5].duration - elapsedBeforeFan >= 3000, '结尾应保留至少 3 秒机房风扇声')

  // PCM audio verification: 3 equal-spaced glass taps + identical breath/voice cadence with narrowband phone filter
  const rate = 22050
  const taps = mod.synthSoundSamples('glassTap3', rate)
  const rms = (arr, t0, t1) => {
    const i0 = Math.floor(t0 * rate)
    const i1 = Math.min(arr.length, Math.floor(t1 * rate))
    let sum = 0
    for (let i = i0; i < i1; i++) sum += arr[i] * arr[i]
    return Math.sqrt(sum / Math.max(1, i1 - i0))
  }
  const peakTime = (arr, t0, t1) => {
    let bestI = Math.floor(t0 * rate)
    let bestV = 0
    const endI = Math.min(arr.length, Math.floor(t1 * rate))
    for (let i = bestI; i < endI; i++) {
      const a = Math.abs(arr[i])
      if (a > bestV) { bestV = a; bestI = i }
    }
    return bestI / rate
  }
  const p1 = peakTime(taps, 0.05, 0.30)
  const p2 = peakTime(taps, 0.45, 0.75)
  const p3 = peakTime(taps, 0.90, 1.25)
  assert.ok(Math.abs((p2 - p1) - (p3 - p2)) < 0.02, `玻璃三下轻敲间隔应相等 (${(p2 - p1).toFixed(3)}s vs ${(p3 - p2).toFixed(3)}s)`)

  const roomPcm = mod.synthSoundSamples('shenyanAnswerRoom', rate)
  const phonePcm = mod.synthSoundSamples('shenyanAnswerPhone', rate)
  assert.equal(roomPcm.length, phonePcm.length, '两次“接到了”录音长度应完全一致')
  // Both carry the soft pre-speech breath (0.06-0.38s) and quiet silence gap (0.39-0.44s) before "接到了"
  const roomBreath = rms(roomPcm, 0.08, 0.36)
  const phoneBreath = rms(phonePcm, 0.08, 0.36)
  const roomSyll = rms(roomPcm, 0.46, 1.66)
  const phoneSyll = rms(phonePcm, 0.46, 1.66)
  assert.ok(roomBreath > 0.015 && phoneBreath > 0.015, '两次录音都必须保留回答前的轻呼吸声')
  assert.ok(roomSyll > roomBreath * 1.5 && phoneSyll > phoneBreath * 1.5)

  // Envelope correlation across 20ms frames proves identical timing/cadence (same source recording)
  const frames = 90
  const envRoom = [], envPhone = []
  for (let f = 0; f < frames; f++) {
    envRoom.push(rms(roomPcm, f * 0.02, (f + 1) * 0.02))
    envPhone.push(rms(phonePcm, f * 0.02, (f + 1) * 0.02))
  }
  const mean = arr => arr.reduce((a, b) => a + b, 0) / arr.length
  const mr = mean(envRoom), mp = mean(envPhone)
  let num = 0, dr = 0, dp = 0
  for (let f = 0; f < frames; f++) {
    num += (envRoom[f] - mr) * (envPhone[f] - mp)
    dr += (envRoom[f] - mr) ** 2
    dp += (envPhone[f] - mp) ** 2
  }
  const corr = num / Math.sqrt(dr * dp)
  assert.ok(corr > 0.92, `两次“接到了”包络高度一致以证明复用同一录音 (r=${corr.toFixed(3)})`)

  // Verify narrowband telephone filter significantly attenuates sub-200Hz room fundamental energy
  const bandEnergy = (arr, hz) => {
    let re = 0, im = 0
    const start = Math.floor(0.46 * rate), end = Math.floor(1.66 * rate)
    const w = (2 * Math.PI * hz) / rate
    for (let i = start; i < end; i++) {
      re += arr[i] * Math.cos(w * i)
      im += arr[i] * Math.sin(w * i)
    }
    return Math.hypot(re, im) / (end - start)
  }
  const roomBass = bandEnergy(roomPcm, 120) / Math.max(1e-6, roomSyll)
  const phoneBass = bandEnergy(phonePcm, 120) / Math.max(1e-6, phoneSyll)
  assert.ok(phoneBass < roomBass * 0.35, `电话听筒版本低频基音应明显衰减呈现窄频质感 (${phoneBass.toFixed(4)} vs ${roomBass.toFixed(4)})`)
})

test('4:3 classic aspect defines 1024x768 desktop / 1440x1080 export without overlapping left icons, right QQ, or taskbar clock', () => {
  assert.deepEqual(mod.sizes.classic, { width: 1024, height: 768, frameWidth: 1440, frameHeight: 1080 })
  assert.deepEqual(mod.sizes.wide, { width: 1152, height: 648, frameWidth: 1920, frameHeight: 1080 })
  assert.deepEqual(mod.sizes.tall, { width: 648, height: 1152, frameWidth: 1080, frameHeight: 1920 })

  const boxes = mod.layout('classic')
  const { width, height } = mod.sizes.classic
  const usableHeight = height - mod.barHeight

  // Right QQ and TTPlayer fit completely inside 1024x768 above taskbar
  assert.ok(boxes.qq.x + boxes.qq.w <= width - 8, '4:3 QQ 窗口不应裁切右边缘')
  assert.ok(boxes.player.x + boxes.player.w <= width - 8, '4:3 千千静听不应裁切右边缘')
  assert.ok(boxes.player.y + boxes.player.h <= usableHeight - 16, '4:3 千千静听应给右下角时钟留出空间')

  // Main workspace windows stay clear of col-0 desktop icons (x=6..88) and right QQ panel
  for (const id of ['ie', 'mail', 'his', 'station', 'explorer', 'viewer', 'chat', 'lan', 'notepad', 'cmd']) {
    const b = boxes[id]
    assert.ok(b.x >= 94, `4:3 窗口 ${id} (x=${b.x}) 应避开左侧第一列桌面图标`)
    assert.ok(b.x + b.w <= boxes.qq.x - 4, `4:3 窗口 ${id} 右边缘 (${b.x + b.w}) 不应遮挡右侧 QQ (x=${boxes.qq.x})`)
    assert.ok(b.y + b.h <= usableHeight - 12, `4:3 窗口 ${id} 底边缘应位于任务栏上方`)
  }

  // Verify Store supports switching across classic / wide / tall seamlessly
  const store = new mod.Store(mod.findEpisode('ep19').show, 'classic')
  assert.equal(store.get().aspect, 'classic')
  assert.equal(store.get().windows.mail.x, boxes.mail.x)
  store.fit('wide')
  assert.equal(store.get().aspect, 'wide')
  assert.equal(store.get().windows.qq.x, mod.layout('wide').qq.x)
  store.fit('tall')
  assert.equal(store.get().aspect, 'tall')
  assert.equal(store.get().windows.qq.x, mod.layout('tall').qq.x)
  store.fit('classic')
  assert.equal(store.get().aspect, 'classic')
  assert.equal(store.get().windows.qq.x, boxes.qq.x)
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

test('Store.reset restores qqTab, dialogs, overlays, notepad, cmd, lan, mail, radio, and his states cleanly', () => {
  const ep14Show = mod.findEpisode('ep14').show
  const store = new mod.Store(ep14Show, 'wide')
  assert.equal(store.get().qqTab, 0)
  assert.equal(store.get().revision, 0)
  assert.equal(store.get().web.page, 'tianya')
  assert.equal(store.get().his.query, 'DH-1999-0314-00')
  assert.equal(store.get().his.selectedId, 'rec_1999')
  assert.equal(store.get().his.records.length, 2)

  store.patch({
    qqTab: 1,
    blackout: true,
    hijacked: true,
    bsod: { code: '0x00000314', file: 'X.SYS', lines: ['test'] },
    titlecard: { title: 'card' },
    notepad: { file: 'custom.txt', text: 'mutated', typing: true },
    cmd: { text: 'C:\\>mutated', typing: true },
    lan: { hosts: [], messages: [{ fromHost: 'NODE-00', fromIp: '10.14.0.0', time: '03:14', text: 'x' }] },
    mail: { items: [], selectedId: '' },
    radio: { listeners: 314, live: false, posts: [] },
    his: { query: 'MUTATED', typing: true, records: [], selectedId: '' }
  })
  store.error('测试错误', '内容')
  store.avAlert('杀毒警报', '拦截失败', { threat: 'Trojan.Test', file: 'C:\\a.exe' })

  assert.equal(store.get().dialogs.length, 2)
  assert.equal(store.get().his.query, 'MUTATED')
  assert.equal(store.get().his.records.length, 0)

  store.reset('tall')
  const after = store.get()
  assert.equal(after.aspect, 'tall')
  assert.equal(after.qqTab, 0)
  assert.equal(after.dialogs.length, 0)
  assert.equal(after.blackout, false)
  assert.equal(after.bsod, null)
  assert.equal(after.titlecard, null)
  assert.equal(after.hijacked, false)
  assert.equal(after.notepad.file, '病案库夜班登记.txt')
  assert.equal(after.lan.messages.length, 0)
  assert.equal(after.mail.items.length, 2)
  assert.equal(after.his.query, 'DH-1999-0314-00')
  assert.equal(after.his.typing, false)
  assert.equal(after.his.selectedId, 'rec_1999')
  assert.equal(after.his.records.length, 2)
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

test('AudioBus capture mode records exact oneshot cues (including lan/radio/dialup/beeper/printer) and tape segments', () => {
  const bus = new mod.AudioBus()
  bus.setCapture(true)
  bus.transport(true, 1)
  bus.tape(true, false, 0, 0)
  bus.play('lan', false, 1250)
  bus.play('radio', false, 2400)
  bus.play('dialup', false, 3100)
  bus.play('beeper', false, 3900)
  bus.play('printer', false, 4600)
  bus.play('train', false, 4800)
  bus.play('cart', false, 5200)
  bus.play('ring3', false, 5500)
  bus.play('disconnect', false, 5800)
  bus.play('lock', false, 5850)
  bus.play('dialup163', false, 5900)
  bus.play('throatEn', false, 5920)
  bus.play('ringback8s', false, 5940)
  bus.play('throatSingle', false, 5960)
  bus.play('fan', false, 5980)
  bus.tape(true, true, 4.2, 5000)
  bus.play('bsod', false, 6000)
  bus.clear(6500)

  const rec = bus.getRecording()
  assert.equal(rec.oneshots.length, 16)
  assert.deepEqual(rec.oneshots[0], { timeMs: 1250, name: 'lan' })
  assert.deepEqual(rec.oneshots[5], { timeMs: 4800, name: 'train' })
  assert.deepEqual(rec.oneshots[6], { timeMs: 5200, name: 'cart' })
  assert.deepEqual(rec.oneshots[7], { timeMs: 5500, name: 'ring3' })
  assert.deepEqual(rec.oneshots[8], { timeMs: 5800, name: 'disconnect' })
  assert.deepEqual(rec.oneshots[9], { timeMs: 5850, name: 'lock' })
  assert.deepEqual(rec.oneshots[14], { timeMs: 5980, name: 'fan' })
  assert.deepEqual(rec.oneshots[15], { timeMs: 6000, name: 'bsod' })
  assert.equal(rec.tapeSegments.length, 2)
})

test('offline bundle exists and contains zero hardcoded machine paths', () => {
  for (const rel of ['offline/index.html', 'offline/stage.js', 'offline/stage.css']) {
    const full = resolve(root, rel)
    assert.ok(existsSync(full), `Missing ${rel}`)
  }
  const bundle = readFileSync(resolve(root, 'offline/stage.js'), 'utf8')
  assert.doesNotMatch(bundle, /codex-runtimes|C:\\\\Users\\\\/i)
})

test('render.mjs resolveEpisodeSpecs and resolveAspectList support 4:3 default, 16:9/9:16 switching, and s1-s5 aliases', async () => {
  const { resolveEpisodeSpecs, resolveAspectList } = await import('../tools/render.mjs')
  const catalog = mod.episodes.map(ep => ({
    id: ep.id,
    code: ep.code,
    season: ep.season,
    aliases: [...(ep.aliases ?? [])]
  }))
  assert.deepEqual(resolveEpisodeSpecs('all', catalog), catalog.map(e => e.id))
  assert.deepEqual(resolveEpisodeSpecs('s2', catalog), ['ep05', 'ep06', 'ep07', 'ep08'])
  assert.deepEqual(resolveEpisodeSpecs('S3', catalog), ['ep09', 'ep10', 'ep11', 'ep12'])
  assert.deepEqual(resolveEpisodeSpecs('s4', catalog), ['ep13', 'ep14', 'ep15', 'ep16'])
  assert.deepEqual(resolveEpisodeSpecs('s5', catalog), ['ep17', 'ep18', 'ep19', 'ep20'])
  assert.deepEqual(resolveEpisodeSpecs('s6', catalog), ['ep21', 'ep22', 'ep23'])
  assert.deepEqual(resolveEpisodeSpecs('ep05-ep07,s2e01,S5E04,s6e01,s6e02,s6e03', catalog), ['ep05', 'ep06', 'ep07', 'ep20', 'ep21', 'ep22', 'ep23'])
  assert.throws(() => resolveEpisodeSpecs('s9', catalog), /未找到第 9 季/)
  assert.throws(() => resolveEpisodeSpecs('ep99', catalog), /未知剧集标识/)

  assert.deepEqual(resolveAspectList(undefined), ['4:3'])
  assert.deepEqual(resolveAspectList('4:3'), ['4:3'])
  assert.deepEqual(resolveAspectList('classic'), ['4:3'])
  assert.deepEqual(resolveAspectList('16:9'), ['16:9'])
  assert.deepEqual(resolveAspectList('9:16'), ['9:16'])
  assert.deepEqual(resolveAspectList('both'), ['9:16', '16:9'])
  assert.deepEqual(resolveAspectList('all'), ['4:3', '16:9', '9:16'])
  assert.throws(() => resolveAspectList('21:9'), /无效画幅/)
})
