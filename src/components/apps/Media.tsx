import { useLayoutEffect } from 'react'
import type { ViewerDoc } from '../../engine/types'
import { useStage } from '../context'
import { XPWindow } from '../xp/Window'
import { Icon } from '../xp/Icon'
import { clamp } from '../../engine/layout'

function ArchivalDoc({ doc }: { doc: ViewerDoc }) {
  if (doc.kind === 'ticket-k314') {
    return (
      <div id="photo-image" className={'scan-doc scan-ticket' + (doc.revealEdge ? ' reveal-edge' : '')}>
        <div className="tk-left-stub">
          <div className="tk-stub-stamp">站台票</div>
          <small>仅限接送站</small>
          <small>当日当次有效</small>
          <div className="tk-price">￥1.00</div>
        </div>
        <div className="tk-main">
          <div className="tk-head">
            <span>中国铁路 · 东河站</span>
            <b>K314 次</b>
          </div>
          <div className="tk-route">东河 ────→ 省城</div>
          <div className="tk-meta">
            <span>1999年03月13日 03:14开</span>
            <span>新空硬座 · 03车 <b>17号</b></span>
          </div>
          {doc.showBackNote && (
            <div className="tk-back-note">
              <small>背面铅笔字：</small>
              <em>“老陈，帮我留个座。”</em>
            </div>
          )}
          <div className="tk-code">DH-19990313-0314-17</div>
        </div>
        <div className="tk-holes" aria-hidden="true"><i /><i /><i /></div>
      </div>
    )
  }
  if (doc.kind === 'timetable-1999') {
    return (
      <div id="photo-image" className="scan-doc scan-timetable">
        <div className="tt-holes" aria-hidden="true"><i /><i /><i /></div>
        <div className="tt-sheet-head">东河火车站 · 1999 年春季旅客列车时刻底表</div>
        <table>
          <thead>
            <tr><th>车次</th><th>始发 / 终到</th><th>东河开点</th><th>省城终到</th><th>备注</th></tr>
          </thead>
          <tbody>
            <tr><td>4412</td><td>东河 — 临川</td><td>00:48</td><td>04:15</td><td>普客</td></tr>
            <tr className="tt-focus"><td><b>K314</b></td><td><b>东河 — 省城</b></td><td><b>03:14</b></td><td><b>07:40</b></td><td>1999.03.13</td></tr>
            <tr><td>K316</td><td>东河 — 省城</td><td>06:20</td><td>10:42</td><td>每日开行</td></tr>
          </tbody>
        </table>
        {doc.showLoanSlip && (
          <div className="tt-loan-slip" id="loan-slip">
            <div className="tt-slip-holes" aria-hidden="true"><i /><i /><i /></div>
            <div className="tt-slip-title">东河站广播室 · 录音底带借条（三孔对齐）</div>
            <p>物品：<b>1999 年站台试播底带（TDK 60分钟）</b></p>
            <p>借用单位：<b>2004 年借东河二中校园广播站</b></p>
            <p>经手人：<b>陈建国</b>　　归还日期：<i>未填</i></p>
          </div>
        )}
      </div>
    )
  }
  if (doc.kind === 'receipt-noodle') {
    const isMerged = doc.variant !== 2
    return (
      <div id="photo-image" className="scan-doc scan-receipt">
        <div className="rc-paper">
          <div className="rc-shop">省城老张牛肉面馆</div>
          <div className="rc-sub">结账小票（保留联）</div>
          <div className="rc-rule" />
          <div className="rc-row"><span>时间：2010-11-10 12:18</span><span>座号：07</span></div>
          <div className="rc-row"><span>品名：红烧牛肉面</span><span>× 1</span></div>
          <div className="rc-row"><span>金额：<b>￥4.50</b></span><span>实收：￥4.50</span></div>
          <div className="rc-rule" />
          <div className={'rc-key-row ' + (isMerged ? 'merged' : 'split')} id="receipt-mode">
            <span>计费方式：</span>
            <b>{isMerged ? '代结　同行 2 人' : '本桌　1 人'}</b>
          </div>
          <div className="rc-row">
            <span>流水号：</span>
            <code id="receipt-serial">{isMerged ? '20101110-0148' : '20101110-0149'}</code>
          </div>
        </div>
      </div>
    )
  }
  if (doc.kind === 'luggage-1999') {
    return (
      <div id="photo-image" className={'scan-doc scan-luggage' + (doc.carbonZoom ? ' carbon' : '')}>
        <div className="lg-head">东河火车站 · 旅客随身物品寄存卡（1999年3月13日）</div>
        <div className="lg-rows">
          <div className="lg-list">
            <div className="lg-item"><span>01</span><b>随车行李　一</b><small>签收格：沈宁</small></div>
            <div className="lg-item"><span>02</span><b>录音箱　　一</b><small className={doc.carbonZoom ? 'lg-cross' : ''}>{doc.carbonZoom ? '复写压痕横跨此格' : '签收格：（空）'}</small></div>
          </div>
          <div className="lg-brace" aria-hidden="true">{'{'}</div>
          <div className="lg-merged-tag">手写并件</div>
        </div>
        <div className="lg-rule-note">
          <b>寄存章程：</b>并件只签一次。签毕封存，不受理补写。
        </div>
        {doc.carbonZoom && (
          <div className="lg-stamp" id="luggage-new-code">
            今日新生成取件号：<code>2010-1111-0314</code>（录音箱待领）
          </div>
        )}
      </div>
    )
  }
  return (
    <div id="photo-image" className="scan-doc scan-boxkey">
      <div className="bk-grid">
        <div className="bk-item" id="box-key-item">
          <div className="bk-key-art">
            <span className="bk-tag">邮电三楼</span>
            <span className="bk-blade" />
          </div>
          <p>箱底缝着的扁铜钥匙</p>
        </div>
        <div className="bk-item">
          <div className="bk-tape-art">
            <b>TDK-60</b>
            <i className="bk-scratch" />
            <small>无日期 · 同款斜划痕</small>
          </div>
          <p>未贴日期的磁带</p>
        </div>
      </div>
      {doc.showTelegraphSlip && (
        <div className="bk-slip" id="telegraph-slip">
          <div className="bk-slip-head">东河旧邮电局 · 第 17 路转报席 座席便条</div>
          <p>“老陈，帮我留个座。她要是打回来，我自己接。”</p>
          <div className="bk-slip-sign">—— 沈砚　1999.03.13</div>
        </div>
      )}
    </div>
  )
}

export function Player(){
  const {assets,s,d,store}=useStage()
  const {track}=assets
  useLayoutEffect(()=>{d.renderPlayer()},[d,s.playing,s.windows.player.open,s.windows.player.mini])
  return <XPWindow id="player" title="千千静听" skin="tt" fixed>
    <div className="tt-lcd">
      <div className="led"><span>{s.playing?'▶':'Ⅱ'}</span><b className="led-time">00:00</b></div>
      <div className="eq">{Array.from({length:36},(_,i)=><i key={i}/>)}</div>
      <div className="song">{track.name}</div><div className="kbps">128 kbps　 44 kHz　 STEREO</div>
    </div>
    <div className="tt-slider"><i/></div>
    <div className="tt-buttons"><button onClick={()=>store.patch({playing:!s.playing})}>{s.playing?'Ⅱ':'▶'}</button>
      <button onClick={()=>store.patch({playing:false,stuck:false})}>■</button>
      <button onClick={()=>store.patch({playing:true,stuck:false})}>▶</button>
      <Icon name="volume" size={14}/><span className="tt-volume"/><b>EQ</b><b>PL</b><b>LRC</b>
    </div>
    <div className="lyrics"><div className="lyrics-list">{track.lyrics.map(([at,text])=><div key={at}>{text}</div>)}</div></div>
  </XPWindow>
}
export function Viewer(){
  const {assets,s,store}=useStage()
  const {zoom,x,y}=s.photo
  const media = s.viewer ?? { name: assets.photo.name, src: assets.photo.src, date: assets.photo.date }
  function set(amt:number,px=x,py=y) {
    const z=clamp(amt,1,6)
    store.patch({photo:{zoom:z,x:z===1 ? .5 :px,y:z===1 ? .5 :py}})
  }
  const dx=clamp(.5-x*zoom,1-zoom,0), dy=clamp(.5-y*zoom,1-zoom,0)
  return <XPWindow id="viewer" title={media.name+' - Windows 图片和传真查看器'}>
    <div className="photo-area" onWheel={e=>set(zoom+(e.deltaY>0?-.4:.4))}>
      <div className="photo-hold" style={{transform:'translate('+dx*100+'%,'+dy*100+'%) scale('+zoom+')'}}>
        {media.doc ? (
          <ArchivalDoc doc={media.doc} />
        ) : (
          <img id="photo-image" draggable="false" src={media.src ?? assets.photo.src} alt={media.name} onClick={e=>{
            const b=e.currentTarget.getBoundingClientRect()
            set(zoom>=5?1:zoom*1.65,(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height)
          }}/>
        )}
        {media.date&&<span>{media.date}</span>}
      </div>
    </div>
    <div className="photo-tools">
      <button onClick={()=>set(1)}><Icon name="viewer" size={20}/>适合窗口</button>
      <button onClick={()=>set(2.2)}><Icon name="pc" size={21}/>实际大小</button>
      <i className="divider"/><button onClick={()=>set(zoom+.5)}><Icon name="search" size={21}/>＋</button>
      <button onClick={()=>set(zoom-.5)}><Icon name="search" size={21}/>－</button>
      <i className="divider"/>{Math.round(zoom*100)}%
    </div>
  </XPWindow>
}
