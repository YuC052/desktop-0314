import { useStage } from '../context'
import { Icon } from '../xp/Icon'
import { XPWindow } from '../xp/Window'

const WAVE_L = [18, 26, 22, 34, 48, 30, 24, 58, 20, 62, 22, 66, 18, 72, 70, 56, 44, 38, 42, 30, 26, 20, 16, 14, 12, 10, 10, 12, 10, 9, 10, 11]
const WAVE_R = [14, 18, 16, 24, 36, 22, 18, 60, 18, 64, 18, 68, 16, 74, 68, 52, 34, 28, 30, 18, 12, 8, 6, 5, 5, 4, 4, 5, 4, 4, 5, 4]
const NODES = ['01 邮电', '02 二中', '03 星河', '04 电台', '05 医院', '06 车站', '07 省城']

export function StationDesk() {
  const { s, store, d } = useStage()
  const st = s.station
  const mode = st.mode

  return (
    <XPWindow id="station" title={st.title}>
      <div className="st-menu tool-row">
        <i className="grip" />
        {mode === 'audio'
          ? ['文件(F)', '编辑(E)', '多轨对照(M)', '变速(S)', '帮助(H)'].map(l => (
              <button key={l} onClick={() => { if (l === '文件(F)') store.close('station') }}>{l}</button>
            ))
          : ['票务管理(F)', '车次检索(Q)', '托运清退(C)', '打印队列(P)', '帮助(H)'].map(l => (
              <button key={l} onClick={() => { if (l === '票务管理(F)') store.close('station') }}>{l}</button>
            ))}
        <span className="st-term">{st.terminal}</span>
      </div>

      {mode === 'ticket' && (
        <div className="st-body" id="station-ticket">
          <div className="st-search tool-row">
            <label htmlFor="station-query-input">车次 / 票底检索：</label>
            <div className="st-query-box inset">
              <input
                id="station-query-input"
                aria-label="车次检索"
                value={st.query}
                onChange={e => store.patch({ station: { ...st, query: e.target.value } })}
                spellCheck={false}
              />
              {st.typing && <i className="his-caret" aria-hidden="true" />}
            </div>
            <button className="classic" onClick={() => d.audio.play('printer', true)}>
              <Icon name="search" size={14} />查询
            </button>
          </div>
          <div className="st-banner inset">
            <div>
              <strong>{st.trainCode || 'K314'} 次（东河 → 省城）</strong>
              <span className="st-stopped">{st.trainStatus || '已停开'}</span>
            </div>
            <div className="st-count" id="station-countdown">
              <small>下一趟进站倒计时</small>
              <code>{st.countdown || '00:05:14'}</code>
            </div>
          </div>
          <div className="st-grid">
            <section className="st-panel inset" id="station-escort">
              <header>送站人 / 检票统计</header>
              <div className="st-stat-row"><span>已检票乘车</span><b>{st.checkedIn ?? 142} 人</b></div>
              <div className="st-stat-row">
                <span>站台送站人</span>
                <b className={(st.escortCount ?? 1) > 1 ? 'st-eerie' : ''}>{st.escortCount ?? 1} 人</b>
              </div>
              <div className="st-note-box">
                <small>备注栏：</small>
                <div id="station-seat-note" className={st.seatDragged ? 'st-dragged' : ''}>
                  {st.seatNote || '（空）'}
                </div>
              </div>
              <button id="station-view-timetable" className="his-evidence-btn" onClick={() => store.open('viewer')}>
                <Icon name="viewer" size={14} />查看 1999.03.13 时刻表原图
              </button>
            </section>
            <section className="st-panel inset" id="station-seats">
              <header>硬座 03 车厢席位图（1999.03.13 K314）</header>
              <div className="st-seat-grid">
                {[15, 16, 17, 18, 19, 20].map(num => {
                  const empty = num === 17
                  return (
                    <div key={num} id={'seat-' + num} className={'st-seat ' + (empty ? 'empty' : 'taken')}>
                      <b>{num}号</b>
                      <span>{empty ? '未就座' : '已检票'}</span>
                    </div>
                  )
                })}
              </div>
              <p className="st-hint">注：17 号席位全程无检票入座记录。</p>
            </section>
          </div>
          <section className="st-queue inset" id="station-print-queue">
            <header><Icon name="print" size={14} />本机票据打印队列（LPT1）</header>
            {(st.printQueue?.length ?? 0) === 0 ? (
              <div className="st-empty">当前无待打印票据。</div>
            ) : (
              <table>
                <thead>
                  <tr><th>编号</th><th>票种</th><th>填写人</th><th>状态</th></tr>
                </thead>
                <tbody>
                  {st.printQueue!.map(job => (
                    <tr key={job.id} className={job.eerie ? 'eerie' : ''}>
                      <td><code>{job.id}</code></td>
                      <td>{job.title}</td>
                      <td><b>{job.owner}</b></td>
                      <td>{job.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </div>
      )}

      {mode === 'audio' && (
        <div className="st-body st-audio-bg" id="station-audio">
          <div className="st-audio-bar">
            <span><b>双声道核对</b>{st.audioSlow ? ' · 0.5x 降速播放中' : ' · 1.0x 原速'}</span>
            <span className="st-audio-time">标尺：00:00 — 00:08</span>
          </div>
          <div className="st-tracks">
            <div className="st-track">
              <div className="st-track-label">L 左声道：{st.leftTrack}</div>
              <div className="st-wave">
                {WAVE_L.map((h, i) => (
                  <i key={i} className={i >= 7 && i <= 14 ? 'cart-mark' : ''} style={{ height: `${h}%` }} />
                ))}
                <div
                  id="station-wave-select"
                  className="st-sel"
                  style={{
                    left: `${((st.audioSelectionStart ?? 0) / 8) * 100}%`,
                    width: `${(((st.audioSelectionEnd ?? 8) - (st.audioSelectionStart ?? 0)) / 8) * 100}%`
                  }}
                >
                  {st.audioHatchedSilence && <div className="st-hatched">环境声 / 空段补齐</div>}
                </div>
              </div>
            </div>
            <div className="st-track">
              <div className="st-track-label">R 右声道：{st.rightTrack}</div>
              <div className="st-wave right">
                {WAVE_R.map((h, i) => (
                  <i key={i} className={i >= 7 && i <= 14 ? 'cart-mark' : ''} style={{ height: `${h}%` }} />
                ))}
                <div
                  className="st-sel"
                  style={{
                    left: `${((st.audioSelectionStart ?? 0) / 8) * 100}%`,
                    width: `${(((st.audioSelectionEnd ?? 8) - (st.audioSelectionStart ?? 0)) / 8) * 100}%`
                  }}
                >
                  {st.audioHatchedSilence && <div className="st-hatched" />}
                </div>
              </div>
            </div>
          </div>
          <div className="st-audio-foot">
            <div id="station-audio-caption" className="st-audio-cap">
              {st.audioCaption || '点击声道对齐 1999 站台原带与 2004 校园试音带。'}
            </div>
            <div className="st-audio-actions">
              <button id="station-save-as" className="xp-btn">另存选区(S)</button>
              <button id="station-open-slip" className="xp-btn" onClick={() => store.open('viewer')}>查看借条</button>
            </div>
          </div>
          {st.audioSavedLabel && (
            <div id="station-audio-saved" className="st-saved-banner">
              {st.audioSavedLabel}
            </div>
          )}
        </div>
      )}

      {mode === 'consign' && (
        <div className="st-body" id="station-consign">
          <div className="st-consign-head inset">
            <div>
              <small>取件编号</small>
              <code id="station-pickup">{st.pickupNo || '1999-0313-17'}</code>
            </div>
            <div>
              <small>领取人</small>
              <b>{st.recipient || '陈建国'}</b>
            </div>
            <div>
              <small>签字板状态</small>
              <span className={st.padDisconnected ? 'st-pad-off' : 'st-pad-on'}>
                {st.padDisconnected ? '已拔开 · 缺经办人' : 'USB 已连接'}
              </span>
            </div>
          </div>
          <div className="st-consign-box inset">
            <div className="st-consign-title">东河老站托运清退核销项（1999 寄存原单）</div>
            <div className="st-checks">
              <label id="chk-person" className={st.personArrived ? 'on' : ''}>
                <input type="checkbox" readOnly checked={Boolean(st.personArrived)} />
                <span>人到（旅客本人确认到站）</span>
              </label>
              <label id="chk-luggage" className={st.luggageArrived ? 'on' : ''}>
                <input type="checkbox" readOnly checked={Boolean(st.luggageArrived)} />
                <span>行李到（仅核销寄存箱体与随车物件）</span>
              </label>
            </div>
            {st.consignNote && <p className="st-consign-note">{st.consignNote}</p>}
            <div className="st-consign-actions">
              <button id="station-unplug-pad" className="xp-btn">断开签字板</button>
              <button id="station-confirm-all" className="xp-btn primary">确认收齐</button>
            </div>
          </div>
          <div className="st-nodes inset" id="station-nodes">
            <div className="st-nodes-row">
              {NODES.map((name, idx) => {
                const lit = idx < (st.nodesLit ?? 5)
                return (
                  <span key={name} className={'st-node ' + (lit ? 'lit' : '')}>
                    <i />{name}
                  </span>
                )
              })}
            </div>
            {st.destNote && <div id="station-dest-note" className="st-dest-note">{st.destNote}</div>}
          </div>
        </div>
      )}

      <div className="his-status">
        <span>操作员：{st.operator}</span>
        <span>东河老火车站 · 内部终端</span>
        <span>NODE-06</span>
      </div>
    </XPWindow>
  )
}
