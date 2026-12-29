import { useStage } from '../context'
import { Icon } from '../xp/Icon'
import { XPWindow } from '../xp/Window'

const RULER_TICKS = [
  { sec: 0, label: '00:00', pct: 0 },
  { sec: 2, label: '00:02', pct: 25 },
  { sec: 4, label: '00:04', pct: 50, splice: true },
  { sec: 6, label: '00:06', pct: 75 },
  { sec: 8, label: '00:08', pct: 100 }
]

// 32 bars across 00:00 - 00:08 (0..15 = 0..4s girl "妈，到站了"; 16..31 = 4..8s male throat-clear + "嗯，收到了")
const SEND_WAVE = [
  14, 24, 52, 68, 44, 20, 58, 72, 64, 38, 18, 46, 62, 50, 26, 12,
  78, 86, 48, 22, 16, 42, 66, 70, 56, 36, 20, 14, 10, 8, 6, 4
]

// 32 bars across 00:00 - 00:08: steady 450Hz PSTN ringback pulses (1s on / 2s off), untouched at 00:04 splice
const RECV_WAVE = [
  56, 60, 58, 56, 10, 8, 8, 8, 8, 8, 8, 8,
  56, 60, 58, 56, 10, 8, 8, 8, 8, 8, 8, 8,
  56, 60, 58, 56, 10, 8, 8, 6
]

const COMPARE_NODES = [
  { id: '2006', label: '2006 星河网吧', code: 'NODE-03 · 17号机', wave: [12, 16, 22, 18, 14, 20, 16, 12, 14, 18, 20, 16, 14, 12, 10, 12, 82, 90, 52, 24, 16, 34, 54, 48, 28, 18, 14, 12, 10, 10, 8, 8] },
  { id: '2008', label: '2008 午夜电台', code: 'NODE-04 · FM 93.14', wave: [16, 22, 28, 20, 18, 24, 18, 16, 14, 20, 24, 18, 16, 14, 12, 12, 82, 90, 52, 24, 18, 36, 56, 50, 30, 20, 16, 14, 12, 10, 10, 8] },
  { id: '2009', label: '2009 市医院', code: 'NODE-05 · 旧病案库', wave: [10, 14, 18, 14, 12, 16, 14, 12, 12, 14, 16, 14, 12, 10, 10, 12, 82, 90, 52, 24, 14, 32, 52, 46, 26, 16, 12, 10, 10, 8, 8, 6] }
]

const RULER_TICKS_12 = [
  { sec: 0, label: '00:00', pct: 0 },
  { sec: 2, label: '00:02', pct: (2 / 12) * 100 },
  { sec: 4, label: '00:04', pct: (4 / 12) * 100, splice: true },
  { sec: 6, label: '00:06', pct: (6 / 12) * 100 },
  { sec: 8, label: '00:08', pct: (8 / 12) * 100, padMark: true },
  { sec: 10, label: '00:10', pct: (10 / 12) * 100 },
  { sec: 12, label: '00:12', pct: 100 }
]

const FULL_1999_WAVE = [
  14, 28, 16, 30, 16, 40,
  24, 56, 70, 48, 26, 62, 74, 58, 42, 22,
  54, 46,
  64, 72, 54, 40, 68, 76, 60, 44, 58, 66, 48, 32,
  62, 70, 56, 42, 66, 74, 58, 44, 52, 60, 42, 28,
  18, 16, 15, 14, 14, 12
]

function formatSec(sec: number, maxSec = 8): string {
  const clamped = Math.max(0, Math.min(maxSec, sec))
  const whole = Math.floor(clamped)
  const frac = Math.round((clamped - whole) * 10)
  const adjWhole = frac === 10 ? whole + 1 : whole
  const adjFrac = frac === 10 ? 0 : frac
  return `00:${String(adjWhole).padStart(2, '0')}.${adjFrac}`
}

export function PostOfficeDesk() {
  const { s, store, d } = useStage()
  const po = s.postoffice
  const maxSec = po.mode === 'playback1999' ? Math.max(8, po.maxSec || 12) : 8
  const playhead = Math.max(0, Math.min(maxSec, po.playhead))
  const playPct = (playhead / maxSec) * 100
  const trimPct = (Math.max(0, Math.min(maxSec, po.trimPoint)) / maxSec) * 100

  function selectChannel(ch: 'send' | 'recv') {
    d.audio.play('click', true)
    store.patch({
      postoffice: {
        ...po,
        channel: ch,
        playhead: 0,
        callStatus: ch === 'recv' ? '未接' : '送出通道就绪'
      }
    })
  }

  function nudgeTrimLeft() {
    d.audio.play('click', true)
    const nextPoint = Math.max(0.2, Math.round((po.trimPoint - 0.2) * 10) / 10)
    store.patch({
      postoffice: {
        ...po,
        trimPoint: nextPoint,
        playhead: nextPoint,
        nudgedSteps: po.nudgedSteps + 1
      }
    })
  }

  function stopAndCut() {
    d.audio.play('click', true)
    store.patch({
      postoffice: {
        ...po,
        trimCut: true,
        breathVisible: false,
        rainGapMarked: true,
        playhead: 0
      }
    })
  }

  function togglePad8() {
    d.audio.play('click', true)
    store.patch({
      postoffice: {
        ...po,
        padTo8s: !po.padTo8s
      }
    })
  }

  function setReceiptChoice(choice: 'proxy' | 'self') {
    d.audio.play('click', true)
    store.patch({
      postoffice: {
        ...po,
        receiptChoice: choice,
        callStatus: choice === 'self' ? '本人确认 · 签认人 沈砚' : '待代转'
      }
    })
  }

  function saveReceipt() {
    d.audio.play('relay', true)
    store.patch({
      postoffice: {
        ...po,
        receiptSaved: true,
        callStatus: po.receiptChoice === 'self' ? '回执已保存（签认人：沈砚）' : '回执已保存（待代转）'
      }
    })
  }

  function toggleLoop() {
    d.audio.play('click', true)
    const next = !po.loopEnabled
    store.patch({
      postoffice: {
        ...po,
        loopEnabled: next,
        callStatus: next ? '循环播放中' : '循环播放已关闭'
      }
    })
  }

  function setTrialRule(rule: 'return' | 'reuse') {
    d.audio.play('click', true)
    store.patch({
      postoffice: {
        ...po,
        trialRule: rule
      }
    })
  }

  function setTrialScope(scope: 'single' | 'all') {
    d.audio.play('click', true)
    store.patch({
      postoffice: {
        ...po,
        trialScope: scope,
        trialHintVisible: true
      }
    })
  }

  function saveTrial() {
    d.audio.play('relay', true)
    store.patch({
      postoffice: {
        ...po,
        trialSaved: true,
        trialAffectedRows: po.trialScope === 'all' ? Math.max(1, po.trialRows.length) : 1,
        callStatus: po.trialScope === 'all' ? '整张试验表已保存（断电保留）' : '本分机设置已保存（断电还原）'
      }
    })
  }

  const meterSegments = 16
  const formatDb = (level: number) => {
    if (level <= 0) return '-∞ dB'
    const db = Math.round((-40 + (Math.min(100, level) / 100) * 37) * 10) / 10
    return `${db.toFixed(1)} dB`
  }

  return (
    <XPWindow id="postoffice" title={po.title}>
      <div className="po-menu tool-row">
        {['文件(F)', '编辑(E)', '查看(V)', '呼叫(C)', '传送(T)', '帮助(H)'].map(label => (
          <button key={label} onClick={() => { if (label === '文件(F)') store.close('postoffice') }}>
            {label}
          </button>
        ))}
        <span className="po-port">{po.portLabel}</span>
      </div>

      {s.voiceCall?.connected && (
        <div className="po-voice-bar" id="po-voice-bar">
          <Icon name="volume" size={14} />
          <span>
            {s.voiceCall.speakerOut
              ? `旁机外放中（许言 QQ 语音 · ${s.voiceCall.withLabel}）`
              : `QQ 语音通话中：${s.voiceCall.withLabel}`}
          </span>
          <b className="po-voice-live">● 已接通</b>
        </div>
      )}

      {po.mode === 'hyperterm' && (
        <div className="po-body" id="po-hyperterm">
          <div className="po-term-banner">
            <span>东河旧邮电局三楼 · 第 17 路转报席双栏核对</span>
            <code>LINK: 163 / COM1 / ACTIVE</code>
          </div>
          <div className="po-split">
            <section className="po-col inset" id="po-col-2011">
              <header>
                <strong>实时线路　{po.liveYear}</strong>
                <span className="po-badge live">LIVE</span>
              </header>
              <div className="po-kv"><span>当前日期：</span><code>{po.liveDate}</code></div>
              <div className="po-kv"><span>接入节点：</span><code>NODE-01 / 17席</code></div>
              <div className="po-kv"><span>端口状态：</span><code>在网保持（未挂断）</code></div>
              <div className="po-kv"><span>外线转存：</span><code>2006_未接转存\给家里.wav</code></div>
              <div className="po-officer" id="po-officer-2011">
                <small>当前值班员</small>
                <b>{po.liveOfficer}</b>
              </div>
              <div className="po-log">
                <div>&gt; ATDT163</div>
                <div>&gt; CONNECT 33600 / ARQ</div>
                <div>&gt; PORT 17 READY (2011-01-07)</div>
                <div className="po-hl">&gt; DUTY_OFFICER = {po.liveOfficer}</div>
              </div>
            </section>
            <section className="po-col inset" id="po-col-1999">
              <header>
                <strong>当班记录　{po.archiveYear}</strong>
                <span className="po-badge arch">ARCHIVE</span>
              </header>
              <div className="po-kv"><span>归档日期：</span><code>{po.archiveDate}</code></div>
              <div className="po-kv"><span>原转报席：</span><code>东河邮电三楼 · 17席</code></div>
              <div className="po-kv"><span>关联车次：</span><code>K314（03:14 东河→省城）</code></div>
              <div className="po-kv"><span>原始状态：</span><code>只读归档（未销号）</code></div>
              <div className="po-officer" id="po-officer-1999">
                <small>当班值班员</small>
                <b>{po.archiveOfficer}</b>
              </div>
              <div className="po-log">
                <div>&gt; LOAD ARCHIVE_19990313.LOG</div>
                <div>&gt; LINE 17 MONITOR ENABLED</div>
                <div>&gt; STATUS: UNANSWERED (00:08)</div>
                <div className="po-hl">&gt; DUTY_OFFICER = {po.archiveOfficer}</div>
              </div>
            </section>
          </div>
        </div>
      )}

      {po.mode === 'dualear' && (
        <div className="po-body po-dark" id="po-dualear">
          <div className="po-rec-head">
            <div>
              <small>载入文件：</small>
              <code>{po.filePath}</code>
            </div>
            <div className="po-rec-id" id="po-rec-id">
              <small>录音编号：</small>
              <strong>{po.recordingId}</strong>
            </div>
          </div>

          <div className="po-meter-bar">
            <span>
              当前监听通道：
              <b id="po-active-channel" className={po.channel === 'send' ? 'ch-send' : po.channel === 'recv' ? 'ch-recv' : ''}>
                {po.channel === 'send' ? '送出（发出去的通话声）' : po.channel === 'recv' ? '来话（打进来的电话声）' : '未选择（每次只能选一边）'}
              </b>
            </span>
            <span className="st-audio-time" id="po-audio-time">
              当前：{formatSec(playhead)} / 00:08.0　｜　定长 00:08
            </span>
          </div>

          <div className="st-ruler po-ruler" id="po-ruler">
            {RULER_TICKS.map(tick => (
              <span
                key={tick.sec}
                className={'st-tick' + (tick.splice ? ' splice' : '') + (tick.pct === 0 ? ' first' : tick.pct === 100 ? ' last' : '')}
                style={{ left: `${tick.pct}%` }}
              >
                <span>{tick.label}</span><i />
              </span>
            ))}
            <span className="st-ruler-head" style={{ left: `${playPct}%` }} aria-hidden="true" />
          </div>

          <div className="po-scope inset" id="po-wave">
            <div className="po-scope-tag">
              <span>{po.channel === 'send' ? 'CH-A · 送出' : po.channel === 'recv' ? 'CH-B · 来话' : '单通道示波窗'}</span>
              <span className="po-splice-note">00:04 接缝标记</span>
            </div>
            <div className={'st-wave po-wave-bars ' + (po.channel === 'recv' ? 'right' : '')}>
              {(po.channel === 'recv' ? RECV_WAVE : SEND_WAVE).map((h, i) => {
                const isIdle = po.channel === null
                const isPastPlayhead = (i / 32) * 8 <= playhead + 0.05
                const isThroat = po.channel === 'send' && i >= 16 && i <= 18
                const cls = isIdle
                  ? 'tail-empty'
                  : isThroat && isPastPlayhead
                    ? 'po-throat-bar'
                    : !isPastPlayhead
                      ? 'po-unplayed'
                      : ''
                return <i key={i} className={cls} style={{ height: `${isIdle ? 8 : h}%` }} />
              })}
              <div className="st-splice-line active" aria-hidden="true" />
              <div id="po-playhead" className="st-playhead" style={{ left: `${playPct}%` }} aria-hidden="true" />
            </div>
            <div className="po-zone-labels">
              <span>00:00 — 00:04</span>
              <span className="po-zone-mid">▲ 00:04 接缝</span>
              <span>00:04 — 00:08</span>
            </div>
          </div>

          <div className="po-caption-box inset" id="po-caption">
            {po.caption || '单通道试听：请先点击「送出」或「来话」。'}
          </div>

          <div className="po-controls">
            <div className="po-radio-group" role="radiogroup" aria-label="试听通道选择">
              <button
                id="po-btn-send"
                className={'classic po-ch-btn' + (po.channel === 'send' ? ' active send' : '')}
                aria-pressed={po.channel === 'send'}
                onClick={() => selectChannel('send')}
              >
                <span className="po-radio-dot">{po.channel === 'send' ? '●' : '○'}</span> 送出
              </button>
              <button
                id="po-btn-recv"
                className={'classic po-ch-btn' + (po.channel === 'recv' ? ' active recv' : '')}
                aria-pressed={po.channel === 'recv'}
                onClick={() => selectChannel('recv')}
              >
                <span className="po-radio-dot">{po.channel === 'recv' ? '●' : '○'}</span> 来话
              </button>
              <span className="po-rule-hint">一次只能选一边 · 切换时标尺归零</span>
            </div>
            <div id="po-call-status" className={'po-call-status' + (po.callStatus.includes('未接') ? ' missed' : '')}>
              状态：<b>{po.callStatus}</b>
            </div>
          </div>
        </div>
      )}

      {po.mode === 'compare' && (
        <div className="po-body po-dark" id="po-compare">
          <div className="po-rec-head">
            <div>
              <small>03:14 跨节点声纹比对：</small>
              <code>{po.recordingId}</code>
            </div>
            <span className={'po-align-tag' + (po.nodesAligned ? ' locked' : '')}>
              {po.nodesAligned ? '三轨清嗓子片段完全重合 · 合播仅一声' : '正在调取跨节点历史录音…'}
            </span>
          </div>

          <div className="po-compare-ruler-row">
            <span className="po-ruler-col-label">节点 / 年份</span>
            <div className="st-ruler po-compare-ruler" id="po-compare-ruler">
              {RULER_TICKS.map(tick => (
                <span
                  key={tick.sec}
                  className={'st-tick' + (tick.splice ? ' splice' : '') + (tick.pct === 0 ? ' first' : tick.pct === 100 ? ' last' : '')}
                  style={{ left: `${tick.pct}%` }}
                >
                  <span>{tick.label}</span><i />
                </span>
              ))}
            </div>
          </div>

          <div className={'po-node-list' + (po.nodesAligned ? ' aligned' : '')} id="po-node-list">
            {COMPARE_NODES.map((node, idx) => {
              const shown = idx < po.visibleNodes
              return (
                <div
                  key={node.id}
                  id={'po-node-' + node.id}
                  className={'po-node-row' + (shown ? ' visible' : ' hidden-row') + (po.nodesAligned && shown ? ' lit' : '')}
                >
                  <div className="po-node-meta">
                    <b>{node.label}</b>
                    <small>{node.code}</small>
                  </div>
                  <div className="st-wave po-node-wave">
                    {node.wave.map((h, i) => {
                      const isThroat = i >= 16 && i <= 18
                      return (
                        <i
                          key={i}
                          className={isThroat ? 'po-throat-bar' : ''}
                          style={{ height: `${h}%` }}
                        />
                      )
                    })}
                    <div className="st-splice-line active" aria-hidden="true" />
                    {po.nodesAligned && <div className="po-lock-band" aria-hidden="true" />}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="po-caption-box inset" id="po-compare-caption">
            {po.caption || '03:14 · 正在对齐历史节点波形…'}
          </div>
        </div>
      )}

      {po.mode === 'playback1999' && (
        <div className="po-body po-1999" id="po-playback1999">
          <div className="po-replay-bar" id="po-replay-bar">
            <div className="po-replay-left">
              <span className="po-replay-badge">▶ 当班记录回放</span>
              <code className="po-replay-id">{po.recordingId}</code>
            </div>
            <div className="po-replay-dt" id="po-replay-datetime">
              <strong>{po.replayDate}</strong>
              <b>{po.replayTime}</b>
            </div>
            <div className="po-duty-pill" id="po-duty-officer">
              <small>值班员</small>
              <strong>{po.dutyOfficer}</strong>
            </div>
          </div>

          {(po.subMode === 'monitor' || po.subMode === 'trim') && (
            <div className="po-1999-console">
              <div className={'po-line-bar' + (po.lineBusy ? ' busy' : '')} id="po-line-bar">
                <span>{po.lineNote || '省城长途转接台 → 第 17 路转报席'}</span>
                <b className="po-line-status">{po.callStatus}</b>
              </div>

              <div className="po-meter-bar po-1999-meter">
                <span>
                  {po.subMode === 'trim'
                    ? `截点定位：${formatSec(po.trimPoint, 12)}（已往前挪 ${po.nudgedSteps} 格）`
                    : '原始监听通道：第 17 路转报席 · 完整波形'}
                </span>
                <span className="st-audio-time" id="po-audio-time-1999">
                  标尺：{formatSec(playhead, 12)} / 00:12.0
                </span>
              </div>

              <div className="st-ruler po-ruler" id="po-ruler-1999">
                {RULER_TICKS_12.map(tick => (
                  <span
                    key={tick.sec}
                    className={
                      'st-tick' +
                      (tick.splice ? ' splice' : '') +
                      (tick.padMark ? ' padmark' : '') +
                      (tick.pct === 0 ? ' first' : tick.pct === 100 ? ' last' : '')
                    }
                    style={{ left: `${tick.pct}%` }}
                  >
                    <span>{tick.label}</span><i />
                  </span>
                ))}
                <span className="st-ruler-head" style={{ left: `${playPct}%` }} aria-hidden="true" />
              </div>

              <div className="po-scope po-1999-scope inset" id="po-scope-1999">
                <div className="po-scope-tag">
                  <span>{po.trimCut ? '短版回听：给家里.wav（截断后）' : '长版原件：宁宁原话.wav（含后半句）'}</span>
                  <span className="po-splice-note">
                    {po.trimCut
                      ? (po.padTo8s ? '吸气声已截除 · 雨声缺口 0.2s · 已空段补齐至 00:08.0' : '吸气声已截除 · 雨声缺口 0.2s')
                      : '红线：上集 00:04 截点（本次继续往前走）'}
                  </span>
                </div>
                <div className="st-wave po-wave-bars po-1999-bars">
                  {FULL_1999_WAVE.map((h, i) => {
                    const barSec = i * 0.25
                    const isCart = i <= 5
                    const isBreath = i === 16 || i === 17
                    const isRainGap = po.trimCut && i === 15
                    const isCutAfter = po.trimCut && i >= 16
                    const isPaddedZone = po.trimCut && po.padTo8s && i >= 16 && i < 32
                    const isPast = barSec <= playhead + 0.08
                    const displayH = isRainGap
                      ? 2
                      : isCutAfter
                        ? (isPaddedZone ? 10 : 4)
                        : h
                    const cls = isRainGap
                      ? 'po-gap-bar'
                      : isCutAfter
                        ? (isPaddedZone ? 'tail-filled' : 'tail-empty')
                        : isBreath && po.breathVisible
                          ? 'po-breath-bar'
                          : isCart
                            ? 'cart-mark'
                            : !isPast
                              ? 'po-unplayed'
                              : ''
                    return <i key={i} className={cls} style={{ height: `${displayH}%` }} />
                  })}
                  <div className="st-splice-line active" style={{ left: `${(4 / 12) * 100}%` }} aria-hidden="true" />
                  <div className="po-pad8-line" style={{ left: `${(8 / 12) * 100}%` }} aria-hidden="true" />
                  {po.breathVisible && !po.trimCut && (
                    <span className="po-breath-tag" id="po-breath-tag" style={{ left: `${(4.1 / 12) * 100}%` }}>
                      吸气声
                    </span>
                  )}
                  {po.rainGapMarked && po.trimCut && (
                    <span className="po-gap-tag" id="po-gap-tag" style={{ left: `${(3.75 / 12) * 100}%` }}>
                      雨声缺 0.2s（吸气声消失）
                    </span>
                  )}
                  {po.trimCut && po.padTo8s && (
                    <div
                      className="po-pad8-hatched"
                      id="po-pad8-hatched"
                      style={{ left: `${(3.9 / 12) * 100}%`, width: `${((8 - 3.9) / 12) * 100}%` }}
                    >
                      空段补齐至 00:08.0
                    </div>
                  )}
                  {po.subMode === 'trim' && (
                    <div className="po-trim-marker" style={{ left: `${trimPct}%` }} aria-hidden="true" />
                  )}
                  <div id="po-playhead" className="st-playhead" style={{ left: `${playPct}%` }} aria-hidden="true" />
                </div>
                <div className="po-zone-labels">
                  <span>00:00 小车三短一长 · “妈，到站了”</span>
                  <span className="po-zone-mid">▲ 00:04（上集截点 / 吸气声）</span>
                  <span>00:08 补齐位 · 00:10.5 原话终</span>
                </div>
              </div>

              <div className="po-caption-box po-1999-caption inset" id="po-caption">
                {po.caption || '当班记录回放就绪…'}
              </div>

              {po.subMode === 'trim' && (
                <div className="po-trim-area">
                  <div className="po-trim-bar">
                    <button id="po-btn-nudge-left" className="classic po-trim-btn" onClick={nudgeTrimLeft}>
                      ◀ 往前挪 1 格
                    </button>
                    <button
                      id="po-btn-stop"
                      className={'classic po-trim-btn' + (po.trimCut ? ' active' : '')}
                      onClick={stopAndCut}
                    >
                      ■ 停止截断
                    </button>
                    <button
                      id="po-chk-pad8"
                      className={'classic po-chk-btn' + (po.padTo8s ? ' checked' : '')}
                      aria-pressed={po.padTo8s}
                      onClick={togglePad8}
                    >
                      <span className="po-chk-box">{po.padTo8s ? '☑' : '☐'}</span> 空段补齐至 8 秒
                    </button>
                    <span className="po-trim-meta">
                      当前截点：<code>{formatSec(po.trimPoint, 12)}</code>
                    </span>
                  </div>

                  <div className="po-file-panel inset" id="po-file-list">
                    <div className="po-file-head">
                      <span>目录：<code>D:\1999_转报录音\</code></span>
                      <span>共 {po.savedFiles.length} 份文件</span>
                    </div>
                    <table className="po-file-table">
                      <thead>
                        <tr>
                          <th style={{ width: '32%' }}>文件名</th>
                          <th style={{ width: '20%' }}>时长</th>
                          <th>状态说明</th>
                        </tr>
                      </thead>
                      <tbody>
                        {po.savedFiles.map(file => (
                          <tr key={file.name} className={file.active ? 'active-file' : file.kept ? 'kept-file' : ''}>
                            <td><Icon name="volume" size={14} /> <b>{file.name}</b></td>
                            <td><code>{file.duration}</code></td>
                            <td>{file.tag}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {po.subMode === 'receipt' && (
            <div className="po-receipt-panel" id="po-receipt-panel">
              <div className="po-receipt-head">
                <strong>第 17 路转报席 · 录音转报回执确认单</strong>
                <code>录音编号：{po.recordingId}</code>
              </div>

              <div className="po-receipt-meta">
                <span>发往分机：<b>市医院 内科病房分机</b></span>
                <span>发送文件：<code>给家里.wav（00:08）</code></span>
                <span>当班值班员：<b>{po.dutyOfficer}</b></span>
              </div>

              <div className="po-receipt-grid" id="po-receipt-grid">
                <section className="po-receipt-card">
                  <header>处理方式选择</header>
                  <div className="po-receipt-body">
                    <div className="po-receipt-radios" role="radiogroup" aria-label="回执处理方式">
                      <button
                        id="po-radio-proxy"
                        className={'classic po-radio-opt' + (po.receiptChoice === 'proxy' ? ' selected' : '')}
                        aria-pressed={po.receiptChoice === 'proxy'}
                        onClick={() => setReceiptChoice('proxy')}
                      >
                        <span className="po-radio-circle">{po.receiptChoice === 'proxy' ? '●' : '○'}</span>
                        <span>请代转</span>
                      </button>
                      <button
                        id="po-radio-self"
                        className={'classic po-radio-opt' + (po.receiptChoice === 'self' ? ' selected' : '')}
                        aria-pressed={po.receiptChoice === 'self'}
                        onClick={() => setReceiptChoice('self')}
                      >
                        <span className="po-radio-circle">{po.receiptChoice === 'self' ? '●' : '○'}</span>
                        <span>本人确认</span>
                      </button>
                    </div>

                    <div className={'po-sign-bar inset' + (po.receiptChoice === 'self' ? ' signed' : '')} id="po-sign-bar">
                      <small>回执署名栏</small>
                      <div className="po-sign-row">
                        <strong id="po-sign-value">
                          {po.receiptChoice === 'self' ? '签认人　沈砚' : '待代转'}
                        </strong>
                        {po.receiptSaved && <span className="po-saved-stamp" id="po-receipt-saved">已保存</span>}
                      </div>
                    </div>
                  </div>
                </section>

                <aside className="po-quote-card" id="po-girl-quote">
                  <header>来话原话摘录（宁宁原话.wav）</header>
                  <blockquote className="po-quote-text inset">
                    「{po.girlQuote}」
                  </blockquote>
                  <div className="po-quote-foot">
                    <span>1999-03-13 07:43 · 完整长版保留未删</span>
                  </div>
                </aside>
              </div>

              <div className="po-receipt-foot" id="po-receipt-foot">
                <div className="po-auto-takeover" id="po-auto-takeover">
                  <i className="po-led-off" aria-hidden="true" />
                  <span>自动接管</span>
                  <small>（未启用）</small>
                </div>
                <button
                  id="po-btn-save"
                  className={'classic po-save-btn' + (po.receiptSaved ? ' saved' : '')}
                  onClick={saveReceipt}
                >
                  保存(S)
                </button>
              </div>
            </div>
          )}

          {po.subMode === 'delivery' && (
            <div className="po-delivery-panel" id="po-delivery-panel">
              {po.deliveryStage >= 1 && (
                <div className="po-delivery-banner" id="po-delivery-ok">
                  <div className="po-delivery-title">
                    <span className="po-ok-check">✓</span>
                    <strong>送达成功</strong>
                  </div>
                  <div className="po-delivery-sub">
                    <span>回放索引：<code>1999-03-14　03:14</code></span>
                    <span>目标分机：<b>市医院 内科病房分机<span className="po-nowrap">（0714-314017）</span></b></span>
                    <span>签认人：<b>沈砚</b></span>
                  </div>
                </div>
              )}

              {po.deliveryStage >= 2 && (
                <div className="po-ext-card inset" id="po-ext-records">
                  <header className="po-ext-head">
                    <span>同一分机状态详单 · 市医院 内科病房分机<span className="po-nowrap">（0714-314017）</span></span>
                    <code className="po-nowrap">{po.recordingId}</code>
                  </header>
                  <div className="po-ext-grid po-ext-cols">
                    <span>日期</span>
                    <span>时间</span>
                    <span>分机状态记录</span>
                  </div>
                  <div className="po-ext-grid po-ext-row dismantled" id="po-ext-row-1">
                    <code>1999-03-13</code>
                    <code>06:50</code>
                    <strong>床旁电话已拆</strong>
                  </div>
                  <div className="po-ext-grid po-ext-row received" id="po-ext-row-2">
                    <code>1999-03-13</code>
                    <code>07:43</code>
                    <strong>收到来话</strong>
                  </div>
                </div>
              )}

              {po.deliveryStage >= 3 && (
                <div className="po-playcount-card" id="po-playcount-line">
                  <code className="po-playcount-file">给家里.wav</code>
                  <strong className="po-playcount-val">完整播放 {po.playCount} 次</strong>
                </div>
              )}
            </div>
          )}

          {po.subMode === 'loopback' && (
            <div className="po-loopback-panel" id="po-loopback-panel">
              <div className="po-loop-strip inset" id="po-loop-strip">
                <div className="po-loop-info">
                  <div className="po-loop-file">
                    <Icon name="volume" size={16} />
                    <code>给家里.wav</code>
                    <span className="po-loop-dur">{formatSec(playhead, 8)} / 00:08.0</span>
                  </div>
                  <div className="po-loop-progress">
                    <div className="po-loop-bar">
                      <i style={{ width: `${Math.min(100, (playhead / 8) * 100)}%` }} />
                    </div>
                  </div>
                </div>
                <div className="po-loop-counter" id="po-loop-count">
                  <small>完整播放次数</small>
                  <strong>{po.playCount}</strong>
                </div>
                <button
                  id="po-btn-loop"
                  className={'classic po-loop-btn' + (po.loopEnabled ? ' active' : '')}
                  aria-pressed={po.loopEnabled}
                  onClick={toggleLoop}
                >
                  <span className="po-chk-box">{po.loopEnabled ? '☑' : '☐'}</span>
                  <span>循环播放</span>
                </button>
              </div>

              <div className="po-fax-bay inset" id="po-fax-bay">
                <div className="po-fax-slot">
                  <span>传真接收口 · 热敏纸进纸</span>
                  <code>{po.faxVisible ? 'RX · 1999-03-14 03:11 · 接收完成' : '待机'}</code>
                </div>
                {po.faxVisible && po.faxNotice ? (
                  <div className="po-fax-viewport">
                    <article
                      className="po-fax-sheet"
                      id="po-fax-notice"
                      style={{
                        transform: `translateY(${Math.round((1 - Math.max(0, Math.min(1, po.faxFeed))) * -100)}%)`,
                        opacity: Math.min(1, po.faxFeed * 2.5 + 0.15)
                      }}
                    >
                      <header className="po-fax-head">
                        <div className="po-fax-org">
                          <strong>{po.faxNotice.hospital}</strong>
                          <span>{po.faxNotice.dept}</span>
                        </div>
                        <span className="po-fax-tag">传真通知单</span>
                      </header>
                      <div className="po-fax-rows">
                        <div className="po-fax-row" id="po-fax-ext">
                          <span>分机</span>
                          <code>{po.faxNotice.ext}</code>
                        </div>
                        <div className="po-fax-row highlight" id="po-fax-death">
                          <span>病故时间</span>
                          <code>{po.faxNotice.deathTime}</code>
                        </div>
                        <div className="po-fax-row" id="po-fax-family">
                          <span>家属</span>
                          <strong>{po.faxNotice.family}</strong>
                        </div>
                      </div>
                      {po.faxNotice.stamp && (
                        <footer className="po-fax-foot">
                          <span>{po.faxNotice.stamp}</span>
                          <code>FAX-17 / 03:11</code>
                        </footer>
                      )}
                    </article>
                  </div>
                ) : (
                  <div className="po-fax-idle">传真线路空闲 · 等待接入…</div>
                )}
              </div>
            </div>
          )}

          {po.subMode === 'trial' && (
            <div className="po-trial-panel" id="po-trial-panel">
              <div className="po-trial-head">
                <strong>第 17 路转报席 · 自动转报试验设置</strong>
                <span className={'po-trial-badge' + (po.trialSaved && po.trialScope === 'all' ? ' persisted' : '')}>
                  {po.trialSaved
                    ? (po.trialScope === 'all' ? '整张试验表 · 断电保留' : '单线临时生效')
                    : '试验表待保存'}
                </span>
              </div>

              <div className="po-trial-table-wrap inset" id="po-trial-table">
                <table className="po-trial-table">
                  <thead>
                    <tr>
                      <th style={{ width: '9%' }}>选</th>
                      <th style={{ width: '25%' }}>分机号</th>
                      <th style={{ width: '34%' }}>对应线路</th>
                      <th>找不到收件人时</th>
                    </tr>
                  </thead>
                  <tbody>
                    {po.trialRows.map((row, idx) => {
                      const affected = idx < po.trialAffectedRows
                      const appliedReuse = affected && po.trialRule === 'reuse'
                      const persisted = affected && po.trialSaved && po.trialScope === 'all'
                      return (
                        <tr
                          key={row.ext}
                          id={'po-trial-row-' + (idx + 1)}
                          className={(affected ? 'selected-row' : '') + (persisted ? ' persisted-row' : '')}
                        >
                          <td className="po-trial-chk">{affected ? '☑' : '☐'}</td>
                          <td><code>{row.ext}</code></td>
                          <td>{row.name}</td>
                          <td className="po-trial-rule-cell">
                            {appliedReuse
                              ? (persisted ? '沿用上次有效应答（断电保留）' : '沿用上次有效应答')
                              : row.defaultRule}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <div className="po-trial-form" id="po-trial-form">
                <div className="po-trial-group">
                  <span className="po-trial-label">找不到收件人时：</span>
                  <div className="po-trial-radios" role="radiogroup" aria-label="找不到收件人时">
                    <button
                      id="po-rule-return"
                      className={'classic po-trial-opt' + (po.trialRule === 'return' ? ' selected' : '')}
                      aria-pressed={po.trialRule === 'return'}
                      onClick={() => setTrialRule('return')}
                    >
                      <span>{po.trialRule === 'return' ? '●' : '○'}</span> 退给来话人
                    </button>
                    <button
                      id="po-rule-reuse"
                      className={'classic po-trial-opt' + (po.trialRule === 'reuse' ? ' selected' : '')}
                      aria-pressed={po.trialRule === 'reuse'}
                      onClick={() => setTrialRule('reuse')}
                    >
                      <span>{po.trialRule === 'reuse' ? '●' : '○'}</span> 沿用上次有效应答
                    </button>
                  </div>
                </div>

                <div className="po-trial-group">
                  <span className="po-trial-label">生效范围：</span>
                  <div className="po-trial-radios" role="radiogroup" aria-label="生效范围">
                    <button
                      id="po-scope-single"
                      className={'classic po-trial-opt' + (po.trialScope === 'single' ? ' selected' : '')}
                      aria-pressed={po.trialScope === 'single'}
                      onClick={() => setTrialScope('single')}
                    >
                      <span>{po.trialScope === 'single' ? '●' : '○'}</span> 仅本分机
                    </button>
                    <button
                      id="po-scope-all"
                      className={'classic po-trial-opt' + (po.trialScope === 'all' ? ' selected' : '')}
                      aria-pressed={po.trialScope === 'all'}
                      onClick={() => setTrialScope('all')}
                    >
                      <span>{po.trialScope === 'all' ? '●' : '○'}</span> 整张试验表（断电保留）
                    </button>
                  </div>
                </div>
              </div>

              <div className="po-trial-foot" id="po-trial-foot">
                <div className="po-trial-hint" id="po-trial-hint">
                  {po.trialHintVisible
                    ? (po.trialScope === 'single'
                        ? '本分机设置仅本次有效，03:14 断电后还原。'
                        : '整张试验表写入断电保留区，03:14 重启后依然生效。')
                    : '当前选中：市医院内科病房分机（0714-314017）'}
                </div>
                <button
                  id="po-trial-save"
                  className={'classic po-trial-save' + (po.trialSaved ? ' saved' : '')}
                  onClick={saveTrial}
                >
                  保存(S)
                </button>
              </div>
            </div>
          )}

          {po.subMode === 'meters' && (
            <div className="po-meters-panel" id="po-meters-panel">
              <div className="po-meters-bar">
                <div className={'po-load-led' + (po.fullLoadLed ? ' lit' : '')} id="po-load-led">
                  <i aria-hidden="true" />
                  <strong>满负荷试验</strong>
                  <span>{po.fullLoadLed ? '已开启' : '未开启'}</span>
                </div>
                <div className={'po-host-pill ' + po.hostState} id="po-host-status">
                  <i aria-hidden="true" />
                  <span>
                    {po.hostState === 'restarting'
                      ? '转报主机：重启断线中…'
                      : po.hostState === 'restored'
                        ? '转报主机：已恢复连接'
                        : '转报主机：在线'}
                  </span>
                </div>
              </div>

              <div className="po-meters-grid" id="po-meters-grid">
                <section className="po-meter-card inset" id="po-meter-mic">
                  <header className="po-meter-head">
                    <div>
                      <strong>话筒输入</strong>
                      <small>CH-1 · MIC IN</small>
                    </div>
                    <span className="po-mic-badge" id="po-mic-status">
                      话筒状态：{po.micStatus}
                    </span>
                  </header>
                  <div className="po-vu-track" aria-label="话筒输入电平表" data-level={po.micLevel}>
                    {Array.from({ length: meterSegments }, (_, idx) => {
                      const threshold = ((idx + 1) / meterSegments) * 100
                      const on = po.micLevel >= threshold - 3 && po.micLevel > 0
                      const zone = idx >= 13 ? 'red' : idx >= 10 ? 'amber' : 'green'
                      return <i key={idx} className={'po-vu-seg ' + zone + (on ? ' on' : '')} />
                    })}
                  </div>
                  <div className="po-meter-foot">
                    <span>-40dB</span>
                    <code id="po-meter-mic-val">{formatDb(po.micLevel)}</code>
                    <span>0dB</span>
                  </div>
                </section>

                <section className="po-meter-card inset" id="po-meter-line">
                  <header className="po-meter-head">
                    <div>
                      <strong>线路回放</strong>
                      <small>CH-2 · LINE OUT</small>
                    </div>
                    <span className={'po-line-badge' + (po.lineLevel > 0 ? ' active' : po.hostState === 'restarting' ? ' down' : '')} id="po-line-status">
                      {po.lineStatus}
                    </span>
                  </header>
                  <div className="po-vu-track" aria-label="线路回放电平表" data-level={po.lineLevel}>
                    {Array.from({ length: meterSegments }, (_, idx) => {
                      const threshold = ((idx + 1) / meterSegments) * 100
                      const on = po.lineLevel >= threshold - 3 && po.lineLevel > 0
                      const zone = idx >= 13 ? 'red' : idx >= 10 ? 'amber' : 'green'
                      return <i key={idx} className={'po-vu-seg ' + zone + (on ? ' on' : '')} />
                    })}
                  </div>
                  <div className="po-meter-foot">
                    <span>-40dB</span>
                    <code id="po-meter-line-val">{formatDb(po.lineLevel)}</code>
                    <span>0dB</span>
                  </div>
                </section>
              </div>

              <div className={'po-host-log inset ' + po.hostState} id="po-host-log">
                <div className="po-host-log-head">
                  <span>转报链路与试验表状态</span>
                  <code>{po.hostState === 'restarting' ? 'COM1 OFFLINE' : 'COM1 ACTIVE'}</code>
                </div>
                <div className="po-host-log-lines">
                  {po.hostLog.map((line, i) => (
                    <div key={i} className={line.includes('保留') ? 'po-log-keep' : line.includes('中断') || line.includes('重启') ? 'po-log-warn' : ''}>
                      &gt; {line}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="po-status">
        <span>东河旧邮电局三楼 · Win98 终端</span>
        <span id="po-status-right">状态：{po.callStatus}</span>
        <span>NODE-01</span>
      </div>
    </XPWindow>
  )
}
