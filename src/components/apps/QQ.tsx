import { useEffect,useLayoutEffect,useRef,useState } from 'react'
import type { QQTab } from '../../engine/types'
import { useStage } from '../context'
import { Icon } from '../xp/Icon'
import { XPWindow } from '../xp/Window'
import { Face } from './Face'

export function Friends(){
  const {s,assets,store,d}=useStage()
  const tab=s.qqTab
  const setTab=(next:QQTab)=>store.patch({qqTab:next})
  const {me,groups,qqTitle}=assets
  const meLabel = me.remark ?? me.nick
  const displayed=tab===0?groups:tab===1?groups.slice(1,2):[{name:'最近联系人',ghostCountOffset:0,friends:groups.flatMap(g=>g.friends).filter(p=>s.messages.some(m=>m.from===p.id||m.to===p.id))}]
  return <XPWindow id="qq" title={qqTitle ?? '腾讯QQ 2006'} skin="qq-skin" fixed>
    <div className="qq-user">
      <Face id={me.face} size={44} status={me.status}/>
      <div><b>{meLabel}</b><span className="level">☀ ★★</span>
        <p>{me.signature}</p><div className="user-tools">
          <Icon name="star"/><Icon name="mail"/><Icon name="player"/><Icon name="globe"/><Icon name="folder"/>
        </div>
      </div>
    </div>
    <div className="tabs">{['好友','群','最近'].map((label,i)=><button key={i} className={tab===i?'on':''} onClick={()=>setTab(i as QQTab)}>
      <Icon name={i===0?'qq':i===1?'chat':'history'}/>{label}</button>)}</div>
    <div className="buddy-list">
      {displayed.map((g,i)=>{
        const index=tab===1?i+1:i
        const folded=tab===0?s.folded[index]:false
        const totalCount=g.friends.length+(g.ghostCountOffset ?? 0)
        return <div key={g.name}>
          <button className="group" onClick={()=>{if(tab===0)store.patch({folded:s.folded.map((v,j)=>j===index?!v:v)})}}>
            <span className={'tri '+(folded?'':'expanded')}/>{g.name}<span> [{g.friends.filter(f=>f.status==='在线'||f.status==='离开').length}/{totalCount}]</span></button>
          {!folded&&g.friends.map(f=>{
            const label=f.remark ?? f.nick
            return <button id={'friend-'+f.id} key={f.id} title={label+' ('+f.number+') - '+f.status}
              className={'buddy '+(f.status==='离线'?'off ':'')+(s.unread===f.id?'pending':'')} onDoubleClick={()=>store.chat(f.id)}>
              <Face id={f.face} status={f.status}/><span>{label}</span>
              {f.status==='离开'&&<small>[离开]</small>}{s.unread===f.id&&f.status==='离线'&&<small>[离线]</small>}{s.unread===f.id&&<Icon name="mail"/>}
            </button>
          })}
        </div>
      })}
    </div>
    <div className="qq-foot"><button onClick={()=>store.patch({start:true})}><Icon name="qq" size={19}/>菜单</button>
      <button onClick={()=>setTab(0)}><Icon name="search"/>查找</button>
      <button onClick={()=>d.browse('news')}><Icon name="globe"/>资讯</button>
      <span className={me.status==='离线'?'gray-light':'green-light'}/>{me.status}<span className="caret"/></div>
  </XPWindow>
}
export function Chat(){
  const {assets,s,store,d}=useStage()
  const f=store.friend(s.friend)!
  const [font,setFont]=useState(false),[faces,setFaces]=useState(false),[hover,setHover]=useState(false)
  const [color,setColor]=useState('#141414')
  const log=useRef<HTMLDivElement>(null)
  const input=useRef<HTMLTextAreaElement>(null)
  const messages=s.messages.filter(m=>m.from===s.friend||(m.from==='me'&&m.to===s.friend))
  useEffect(()=>{setFont(false);setFaces(false);setHover(false);setColor('#141414')},[s.revision])
  useLayoutEffect(()=>{
    if(log.current)log.current.scrollTop=log.current.scrollHeight
  },[s.messages,s.friend,s.windows.chat.open,s.windows.chat.mini])
  function nudge(){
    store.patch({shake:true})
    window.setTimeout(()=>store.patch({shake:false}),430)
  }
  const fLabel = f.remark ?? f.nick
  const meLabel = assets.me.remark ?? assets.me.nick
  const isOicq99 = s.osTheme === 'win98'
  const chatTitle = isOicq99 ? 'OICQ 99b - 与 ' + fLabel + ' 交谈中' : '与 ' + fLabel + ' (' + f.number + ') 聊天中'
  return <XPWindow id="chat" title={chatTitle} skin="qq-skin">
    <div className="chat-head"><Face id={f.face} size={36} status={f.status}/><div><b>{fLabel}</b>　({f.number})　[{f.status}]<p>{f.signature}</p></div>
      <div className="chat-actions"><Icon name="mail" size={22}/><Icon name="folder" size={24}/><Icon name="volume" size={22}/><Icon name="network" size={22}/></div>
    </div>
    <div className="chat-grid">
      <div className="chat-main">
        <div className="chat-log" ref={log}>
          <div className="qq-safe"><Icon name="help" size={14}/>{isOicq99 ? 'OICQ 99b · 东河旧邮电局 163 拨号专线 · 1999' : '聊天时请勿轻信汇款、中奖消息，注意保护个人信息。'}</div>
          {messages.map((m,i)=><div className="msg" key={i}>
            <div className={m.from==='me'?'mine':'theirs'}>{m.from==='me'?meLabel:fLabel}　{m.time}</div>
            <p>{m.text}</p>
            {m.photo&&<button id="chat-file" className="chat-file" onClick={()=>store.open('viewer')}><Icon name="viewer" size={20}/>{assets.photo.name}　查看图片</button>}
          </div>)}
        </div>
        <div className="chat-tools">
          <button title="字体颜色" onClick={()=>{setFont(!font);setFaces(false)}}><strong>A</strong></button>
          <button id="chat-emoji" title="表情" onClick={()=>{setFaces(!faces);setFont(false)}}><Face id="sun" size={18}/><span className="caret"/></button>
          <button title="发送图片" onClick={()=>store.open('viewer')}><Icon name="viewer" size={18}/></button>
          <button title="窗口抖动" onClick={nudge}><Icon name="pc" size={19}/></button>
          <i className="divider"/><Icon name="folder" size={18}/><Icon name="mail" size={16}/>
          <button className="chat-history" onClick={()=>{if(log.current)log.current.scrollTop=0}}><Icon name="history"/>聊天记录</button>
          {font&&<div className="tool-pop raised">{['#141414','#0044cf','#cd2618','#13833e','#9d32b0'].map(c=>
            <button key={c} style={{background:c}} onClick={()=>{setColor(c);setFont(false)}}/>)}</div>}
          {faces&&<div className="tool-pop raised">{['^_^','T_T','-_-!','>_<','^o^'].map(c=>
            <button key={c} onClick={()=>{store.patch({draft:s.draft+c});setFaces(false)}}>{c}</button>)}</div>}
        </div>
        <div className="draft-box">
          <textarea id="draft" ref={input} spellCheck={false} aria-label="聊天输入框" value={s.draft}
            style={{color}} onChange={e=>store.patch({draft:e.target.value})}
            onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();store.send()}}}/>
          {s.typing&&<div className="fake-input"><span style={{visibility:'hidden'}}>{s.draft}</span><i className="cursor"/>
            {s.ime&&<div className="ime"><div><b>智</b> {s.ime.pinyin}<em>丨</em><small>智能 ABC　标准</small></div>
              {s.ime.words.length>0&&<section>{s.ime.words.map((w,i)=><span key={i} className={i===s.ime?.selected?'chosen':''}>{i+1}.{w}</span>)}　›</section>}</div>}
          </div>}
        </div>
      </div>
      <aside className="profile">
        <div className="portrait"><Face id={f.face} size={94} status={f.status}/></div>
        <b>{fLabel}</b><small>{f.number}</small>
        <button id="friend-ip" onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)} onClick={()=>store.patch({ip:!s.ip})}>
          <Icon name="globe" size={15}/>IP 归属地</button>
        {(hover||s.ip)&&<div id="ip-tip"><b>对方 IP：{f.ip}</b><br/>所在地区：{f.location}<br/>本机 IP：{assets.me.ip}</div>}
        <div className="portrait self"><Face id={assets.me.face} size={75} status={assets.me.status}/></div>
      </aside>
    </div>
    <div className="chat-foot"><span>{s.typing?'智能 ABC 输入法':f.status==='离线'?'对方不在线，您可以发送离线消息。':''}</span>
      <div id="chat-choice">
        <button id="dismiss-chat" onClick={()=>store.close('chat')}>关闭(C)</button>
        <button id="send" onClick={()=>{store.send();d.audio.play('click',true)}}>发送(S)　▾</button>
      </div>
    </div>
  </XPWindow>
}
