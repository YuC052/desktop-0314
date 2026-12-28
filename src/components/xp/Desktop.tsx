import { useEffect,useState } from 'react'
import type { AppId,Page } from '../../engine/types'
import { Browser } from '../apps/Browser'
import { Friends,Chat } from '../apps/QQ'
import { Player,Viewer } from '../apps/Media'
import { useStage } from '../context'
import { ErrorDialog } from './Window'
import { Icon,type IconKey } from './Icon'

const shortcuts:[IconKey,string,AppId,Page?][]=[
  ['folder','我的文档','viewer'],['pc','我的电脑','viewer'],['network','网上邻居','ie','news'],
  ['trash','回收站','ie','missing'],['ie','Internet Explorer','ie','forum'],['qq','腾讯QQ','qq'],
  ['player','千千静听','player'],['viewer','我的图片','viewer']
]
export function Desktop(){
  const {s,store,assets,d}=useStage()
  const [selected,select]=useState(-1)
  useEffect(()=>{select(-1)},[s.revision])
  function launch(id:AppId,page?:Page) {
    if(page)d.browse(page)
    if(id==='player')store.patch({playing:true})
    store.open(id)
  }
  const labels:Record<AppId,string>={ie:assets.web[s.web.page].title,qq:'腾讯QQ 2006',player:assets.track.name,chat:store.friend(s.friend)?.nick??'聊天',viewer:assets.photo.name}
  return <div className={'desk '+s.aspect} style={{backgroundImage:'url("'+assets.wallpaper+'")'}}
    onPointerDown={e=>{
      if(e.target===e.currentTarget)select(-1)
      if(s.start&&!(e.target as Element).closest('.start-menu,.start-btn'))store.patch({start:false})
    }}>
    <div className="shortcuts">
      {shortcuts.map(([name,label,app,page],i)=><button key={label} className={selected===i?'selected':''}
        onClick={()=>select(i)} onDoubleClick={()=>launch(app,page)}>
        <Icon name={name} size={36}/>{['player','qq'].includes(name)&&<i className="shortcut-arrow">↗</i>}
        <span>{label}</span>
      </button>)}
    </div>
    <Browser/><Friends/><Chat/><Player/><Viewer/>
    {s.dialogs.map(x=><ErrorDialog key={x.id} data={x}/>)}
    {s.start&&<div className="start-menu">
      <header><Icon name="windows" size={31}/>{assets.me.nick}</header>
      {([['ie','Internet Explorer','forum'],['ie',assets.news.site,'news'],['ie','浏览历史 · 404','missing'],['ie','上机记录.txt','broken'],
        ['qq','腾讯QQ'],['player','千千静听'],['viewer','我的图片']] as [AppId,string,Page?][]).map(([id,label,page])=>
          <button key={label} onClick={()=>launch(id,page)}><Icon name={id} size={23}/>{label}</button>)}
    </div>}
    <footer className="taskbar">
      <button className="start-btn" onClick={()=>store.patch({start:!s.start})}><Icon name="windows" size={24}/>开始</button>
      <div className="quick">
        <button title="显示桌面" onClick={()=>{
          const some=Object.values(s.windows).some(w=>w.open&&!w.mini)
          for(const id of Object.keys(s.windows) as AppId[]) if(s.windows[id].open)store.pane(id,{mini:some})
        }}><Icon name="pc" size={18}/></button>
        <button title="Internet Explorer" onClick={()=>store.open('ie')}><Icon name="ie" size={17}/></button>
        <button title="千千静听" onClick={()=>launch('player')}><Icon name="player" size={17}/></button>
      </div>
      <div className="tasks">
        {(['ie','qq','chat','viewer','player'] as AppId[]).filter(id=>s.windows[id].open).map(id=>{
          const w=s.windows[id],active=!w.mini&&w.z===store.front()
          return <button key={id} className={active?'pressed':''} onClick={()=>active?store.pane(id,{mini:true}):store.open(id)}>
            <Icon name={id==='chat'?'qq':id}/><span>{labels[id]}</span></button>
        })}
      </div>
      <span className="lang">CH</span>
      <div className="tray">
        <i>‹</i><Icon name="network" size={17}/><Icon name="volume" size={16}/>
        <button id="tray-qq" title={s.unread?'您有新的消息':'腾讯QQ'} className={s.unread?'notify':''}
          onClick={()=>s.unread?store.chat(s.unread):store.open('qq')}><Icon name="qq" size={18}/></button>
        <time id="clock" title={d.show.initial.date}>{s.clock}</time>
      </div>
    </footer>
    <div className="ghost"><svg width="15" height="22" viewBox="0 0 15 22"><path d="M.7 1.3v16l4-4 3.4 7.3 3.1-1.5-3.3-7.2h5.5Z" fill="#fff" stroke="#111" strokeWidth="1.35"/></svg></div>
  </div>
}
