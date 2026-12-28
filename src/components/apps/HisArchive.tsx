import { useLayoutEffect, useRef } from 'react'
import { useStage } from '../context'
import { XPWindow } from '../xp/Window'
import { Icon } from '../xp/Icon'

export function HisArchive() {
  const { assets, s, store, d } = useStage()
  const detailRef = useRef<HTMLDivElement>(null)
  const cfg = assets.his
  const title = cfg?.title ?? '东河市人民医院 HIS 病案检索终端 v2.4'
  const terminal = cfg?.terminal ?? 'HIS-ARCH17 (10.14.5.17)'
  const operator = cfg?.operator ?? '顾明 (信息科夜班)'
  const records = s.his.records
  const selected = records.find(r => r.id === s.his.selectedId) ?? records[0]

  useLayoutEffect(() => {
    if (detailRef.current) detailRef.current.scrollTop = 0
  }, [s.his.selectedId, s.windows.his.open, s.windows.his.mini])

  function openEvidence() {
    store.open('viewer')
    d.audio.play('click', true)
  }

  return (
    <XPWindow id="his" title={title}>
      <div className="his-menu tool-row">
        <i className="grip" />
        {['病案管理(F)', '检索查询(Q)', '扫描归档(S)', '院内专线(N)', '帮助(H)'].map(label => (
          <button
            key={label}
            onClick={() => {
              if (label === '病案管理(F)') store.close('his')
              if (label === '帮助(H)') store.error('关于东河 HIS 2.4', '东河市人民医院病案信息管理系统 v2.4\n内网专线：10.14.5.17（只读归档终端）')
            }}
          >
            {label}
          </button>
        ))}
        <span className="his-term">{terminal}</span>
      </div>
      <div className="his-search tool-row">
        <i className="grip" />
        <label htmlFor="his-query-input">病案号/关键词：</label>
        <div className="his-query-box inset">
          <input
            id="his-query-input"
            aria-label="病案检索关键词"
            value={s.his.query}
            onChange={e => store.patch({ his: { ...s.his, query: e.target.value } })}
            spellCheck={false}
          />
          {s.his.typing && <i className="his-caret" aria-hidden="true" />}
        </div>
        <button
          id="his-search-btn"
          className="classic"
          onClick={() => d.audio.play('printer', true)}
        >
          <Icon name="search" size={14} />检索(S)
        </button>
        <button
          className="classic"
          onClick={() => store.error('HIS 病案打印', '针式打印机脱机：纸盒为空（端口 LPT1）。')}
        >
          <Icon name="print" size={14} />打印
        </button>
      </div>
      <div className="his-body">
        <div className="his-list inset" id="his-list">
          <table>
            <thead>
              <tr>
                <th style={{ width: '25%' }}>病案号</th>
                <th style={{ width: '16%' }}>患者姓名</th>
                <th style={{ width: '22%' }}>收治/归档日期</th>
                <th style={{ width: '19%' }}>科室</th>
                <th style={{ width: '18%' }}>状态</th>
              </tr>
            </thead>
            <tbody>
              {records.map(rec => {
                const active = selected?.id === rec.id
                return (
                  <tr
                    key={rec.id}
                    id={'his-row-' + rec.id}
                    className={[active ? 'selected' : '', rec.eerie ? 'eerie' : ''].filter(Boolean).join(' ')}
                    onClick={() => store.patch({ his: { ...s.his, selectedId: rec.id } })}
                  >
                    <td><code>{rec.caseNo}</code></td>
                    <td>{rec.patient}</td>
                    <td>{rec.admitDate}</td>
                    <td>{rec.department}</td>
                    <td>{rec.status}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="his-detail inset" id="his-detail" ref={detailRef}>
          {selected ? (
            <>
              <div className="his-chart-head">
                <strong>东河市人民医院 · 住院病案首页（电子归档）</strong>
                <span className={selected.eerie ? 'his-badge eerie' : 'his-badge'}>{selected.status}</span>
              </div>
              <table className="his-meta-table">
                <tbody>
                  <tr>
                    <th>病案号</th>
                    <td><code>{selected.caseNo}</code></td>
                    <th>患者姓名</th>
                    <td className={selected.eerie ? 'eerie-val' : ''}><b>{selected.patient}</b>（{selected.gender}）</td>
                  </tr>
                  <tr>
                    <th>出生日期</th>
                    <td className={selected.eerie ? 'eerie-val' : ''}>{selected.birthDate}</td>
                    <th>收治/离院</th>
                    <td className={selected.eerie ? 'eerie-val' : ''}>{selected.admitDate}</td>
                  </tr>
                  <tr>
                    <th>收治科室</th>
                    <td>{selected.department}</td>
                    <th>经治医师</th>
                    <td>{selected.doctor}</td>
                  </tr>
                  <tr>
                    <th>家属签字</th>
                    <td className={selected.eerie ? 'eerie-val' : ''}><b>{selected.guardian}</b></td>
                    <th>随身物品</th>
                    <td>{selected.items}</td>
                  </tr>
                </tbody>
              </table>
              {selected.evidencePhoto && (
                <div className="his-evidence-bar">
                  <span>物证附件：</span>
                  <button id="his-evidence-btn" className="his-evidence-btn" onClick={openEvidence}>
                    <Icon name="viewer" size={14} />
                    {selected.evidencePhoto}
                  </button>
                </div>
              )}
              <div className="his-notes">
                <div className="his-notes-title">病程摘要与归档备注：</div>
                {selected.notes.map((line, i) => (
                  <p key={i} className={selected.eerie && i === selected.notes.length - 1 ? 'eerie-note' : ''}>
                    {line}
                  </p>
                ))}
              </div>
            </>
          ) : (
            <div className="his-empty">请输入病案号或关键词检索地下病案库历史档案。</div>
          )}
        </div>
      </div>
      <div className="his-status">
        <span>操作员：{operator}</span>
        <span>共检索到 {records.length} 份档案</span>
        <span>只读节点：NODE-05</span>
      </div>
    </XPWindow>
  )
}
