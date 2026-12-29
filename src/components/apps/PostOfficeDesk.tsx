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

function formatSec(sec: number): string {
  const clamped = Math.max(0, Math.min(8, sec))
  return `00:0${clamped.toFixed(1)}`
}

export function PostOfficeDesk() {
  const { s, store, d } = useStage()
  const po = s.postoffice
  const playhead = Math.max(0, Math.min(8, po.playhead))
  const playPct = (playhead / 8) * 100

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

      <div className="po-status">
        <span>东河旧邮电局三楼 · Win98 终端</span>
        <span id="po-status-right">状态：{po.callStatus}</span>
        <span>NODE-01</span>
      </div>
    </XPWindow>
  )
}
