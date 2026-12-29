import { useEffect,useState } from 'react'
import type { DesktopShortcut } from '../../desktop/shortcuts'
import type { AppId,Page } from '../../engine/types'
import { Browser } from '../apps/Browser'
import { Friends,Chat } from '../apps/QQ'
import { Player,Viewer } from '../apps/Media'
import { Notepad } from '../apps/Notepad'
import { CommandPrompt } from '../apps/CommandPrompt'
import { LanMessenger } from '../apps/LanMessenger'
import { MailClient } from '../apps/MailClient'
import { HisArchive } from '../apps/HisArchive'
import { Explorer } from '../apps/Explorer'
import { StationDesk } from '../apps/StationDesk'
import { useStage } from '../context'
import { ErrorDialog } from './Window'
import { Icon,type IconKey } from './Icon'

const baseShortcuts:[IconKey,string,AppId,Page?,string?][]=[
  ['folder','我的文档','viewer'],
  ['pc','我的电脑','viewer'],
  ['network','网上邻居','ie','news'],
  ['trash','回收站','ie','missing'],
  ['ie','Internet Explorer','ie','forum'],
  ['qq','腾讯QQ','qq'],
  ['player','千千静听','player'],
  ['notepad','上机记录.txt','notepad',undefined,'shortcut-notepad']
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
  function launchShortcut(sc:DesktopShortcut) {
    if(sc.folderId) {
      store.openFolder(sc.folderId)
      return
    }
    if(sc.notepadFile && sc.notepadText!==undefined) {
      store.patch({notepad:{file:sc.notepadFile,text:sc.notepadText,typing:false}})
      store.open('notepad')
      return
    }
    if(sc.app) launch(sc.app, sc.page)
  }
  const profile=assets.desktopProfile
  const shortcuts:[IconKey,string,AppId,Page?,string?][]=baseShortcuts.map((item,i)=>
    i===2&&assets.desktopSlot
      ?[assets.desktopSlot.app,assets.desktopSlot.label,assets.desktopSlot.app,undefined,assets.desktopSlot.domId]
      :item
  )
  const mailClient=assets.mail?.clientTitle ?? 'Outlook Express'
  const activeFolder=s.explorer.filesystem?.folders[s.explorer.folderId]
  const activeViewer=s.viewer ?? assets.photo
  const labels:Record<AppId,string>={
    ie:assets.web[s.web.page]?.title ?? 'Internet Explorer',
    qq:assets.qqTitle ?? '腾讯QQ 2006',
    player:assets.track.name,
    chat:store.friend(s.friend)?.remark ?? store.friend(s.friend)?.nick ?? '聊天',
    viewer:activeViewer.name,
    notepad:s.notepad.file+' - 记事本',
    cmd:'C:\\WINDOWS\\system32\\cmd.exe',
    lan:assets.lan?.title ?? '飞鸽传书 IPMSG',
    mail:(assets.mail?.folder ?? '收件箱')+' - '+mailClient,
    his:assets.his?.title ?? 'HIS 病案检索终端',
    explorer:activeFolder?.name ?? '我的电脑',
    station:s.station.title
  }
  const startItems:[AppId,string,Page?][]=[
    ['ie','Internet Explorer',assets.tianya?'tianya':'forum'],
    assets.tianya
      ?['ie','天涯社区 · 莲蓬鬼话','tianya']
      :assets.radio
        ?['ie','FM 93.14 午夜电台','radio']
        :['ie',assets.qzone?.owner ?? 'QQ 空间','qzone'],
    ['ie',assets.news.site,'news'],
    ...(assets.station?[['station',s.station.title] as [AppId,string]]:[]),
    ...(profile?[['explorer','我的文档'] as [AppId,string]]:[]),
    ...(assets.his?[['his','HIS 病案检索终端'] as [AppId,string]]:[]),
    ...(assets.lan?[['lan','飞鸽传书 IPMSG'] as [AppId,string]]:[]),
    ...(assets.mail?[['mail',mailClient] as [AppId,string]]:[]),
    ['notepad',s.notepad.file],
    ['cmd','命令提示符'],
    ['qq',assets.qqTitle ?? '腾讯QQ'],
    ['player','千千静听']
  ]
  return <div className={'desk '+s.aspect} style={{backgroundColor:profile?.wallpaperTint,backgroundImage:'url("'+assets.wallpaper+'")'}}
    onPointerDown={e=>{
      if(e.target===e.currentTarget)select(-1)
      if(s.start&&!(e.target as Element).closest('.start-menu,.start-btn'))store.patch({start:false})
    }}>
    {profile ? (
      <div className={'shortcuts profile-shortcuts '+(profile.kind==='personal'?'personal':'public')}>
        {profile.shortcuts.map((sc,i)=>{
          const style=s.aspect==='wide'&&sc.col!==undefined&&sc.row!==undefined
            ?{position:'absolute' as const,left:6+sc.col*86+(sc.jitterX??0),top:8+sc.row*76+(sc.jitterY??0)}
            :undefined
          return <button key={sc.id} id={sc.domId} title={sc.title} style={style} className={selected===i?'selected':''}
            onClick={()=>select(i)} onDoubleClick={()=>launchShortcut(sc)}>
            <Icon name={sc.icon as IconKey} size={36}/>{sc.isShortcut&&<i className="shortcut-arrow">↗</i>}
            <span>{sc.label}</span>
          </button>
        })}
      </div>
    ) : (
      <div className="shortcuts">
        {shortcuts.map(([name,label,app,page,domId],i)=>{
          const text=app==='notepad'?s.notepad.file:label
          return <button key={label} id={domId} className={selected===i?'selected':''}
          onClick={()=>select(i)} onDoubleClick={()=>launch(app,page)}>
          <Icon name={name} size={36}/>{['player','qq','lan','his'].includes(name)&&<i className="shortcut-arrow">↗</i>}
          <span>{text}</span>
        </button>})}
      </div>
    )}
    <Browser/><Friends/><Chat/><Notepad/><CommandPrompt/><LanMessenger/><MailClient/><HisArchive/><Explorer/><StationDesk/><Player/><Viewer/>
    {s.dialogs.map(x=><ErrorDialog key={x.id} data={x}/>)}
    {s.start&&<div className="start-menu">
      <header><Icon name="windows" size={31}/>{profile?.startUser ?? assets.me.nick}</header>
      {startItems.map(([id,label,page])=>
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
        {(['ie','qq','chat','explorer','station','his','lan','mail','notepad','cmd','viewer','player'] as AppId[]).filter(id=>s.windows[id].open).map(id=>{
          const w=s.windows[id],active=!w.mini&&w.z===store.front()
          return <button key={id} className={active?'pressed':''} onClick={()=>active?store.pane(id,{mini:true}):store.open(id)}>
            <Icon name={id==='chat'?'qq':id}/><span>{labels[id]}</span></button>
        })}
      </div>
      {profile?.machineBadge&&<span id="machine-badge" className="machine-badge" title={profile.machineLabel}>{profile.machineBadge}</span>}
      <span className="lang">CH</span>
      <div className="tray">
        <i>‹</i><Icon name="network" size={17}/><Icon name="volume" size={16}/>
        <button id="tray-qq" title={s.unread?'您有新的消息':'腾讯QQ'} className={s.unread?'notify':''}
          onClick={()=>s.unread?store.chat(s.unread):store.open('qq')}><Icon name="qq" size={18}/></button>
        <time id="clock" title={d.show.initial.date}>{s.clock}</time>
      </div>
    </footer>
    {s.blackout&&<div id="blackout" className="blackout-layer" aria-hidden="true"/>}
    {s.bsod&&<div id="bsod" className="bsod-screen" role="status">
      <p>A problem has been detected and Windows has been shut down to prevent damage to your computer.</p>
      <p className="bsod-file">{s.bsod.file}</p>
      {s.bsod.lines.map((line,i)=><p key={i} className="bsod-note">{line}</p>)}
      <p>If this is the first time you&apos;ve seen this Stop error screen, restart your computer. If this screen appears again, follow these steps:</p>
      <p>Check to make sure any new hardware or software is properly installed. Disable BIOS memory options such as caching or shadowing.</p>
      <p className="bsod-stop">Technical information:<br/><br/>*** STOP: {s.bsod.code}<br/>*** {s.bsod.file} - Address F78A0314 base at F7890000, DateStamp 44e4c314</p>
      <p className="bsod-dump">Beginning dump of physical memory...<br/>Physical memory dump complete. Contact your system administrator or technical support group for further assistance.</p>
    </div>}
    {s.titlecard&&<div id="titlecard" className="titlecard-screen" role="status">
      <div className="titlecard-inner">
        {s.titlecard.date&&<div className="titlecard-date">{s.titlecard.date}</div>}
        <h1>{s.titlecard.title}</h1>
        {s.titlecard.subtitle&&<p>{s.titlecard.subtitle}</p>}
      </div>
    </div>}
    <div className={'pointers'+(s.bsod||s.blackout||s.titlecard?' hidden':'')} aria-hidden="true">
      {['hand','remote'].map(mode=><div key={mode} className={'ghost '+mode}>
        <svg width="18" height="25" viewBox="0 0 16 23">
          <path d="M1 1.5v16l4-4 3.4 7.3 3.1-1.5-3.3-7.2h5.5Z"
            fill={mode==='hand'?'#fff':'#080808'} stroke={mode==='hand'?'#111':'white'} strokeWidth="1.35"/>
        </svg>
      </div>)}
    </div>
  </div>
}
