import { useEffect,useLayoutEffect,useRef,useState,useSyncExternalStore } from 'react'
import type { Aspect,Episode,Glitch,Speed } from '../engine/types'
import { sizes } from '../engine/layout'
import { useDirector,useStage } from './context'
import { Desktop } from './xp/Desktop'
import { Symbols } from './xp/Icon'

function Filters(){
  return <svg width="0" height="0" style={{position:'absolute'}} aria-hidden="true"><defs>
    <filter id="rgb" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
      <feOffset dx="1.45" in="SourceGraphic" result="a"/>
      <feColorMatrix in="a" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/>
      <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="cy"/>
      <feBlend in="r" in2="cy" mode="screen"/>
    </filter>
    <filter id="tear" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
      <feOffset in="SourceGraphic" dx="-32" dy="5" result="shift"/>
      <feFlood id="tear-band" x="0%" y="31%" width="100%" height="14%" floodColor="white" result="mask"/>
      <feComposite in="shift" in2="mask" operator="in" result="strip"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="strip"/></feMerge>
    </filter>
  </defs></svg>
}
function time(ms:number) {
  const n=Math.floor(ms/1000)
  return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
}
function fullscreen(){
  if(document.fullscreenElement)void document.exitFullscreen()
  else void document.documentElement.requestFullscreen().catch(()=>{})
}
interface StageProps {
  clean: boolean
  autoplay: boolean
  episodes?: readonly Episode[]
  episodeId?: string
  onEpisodeChange?: (id: string) => void
  onAspectChange?: (aspect: Aspect) => void
}
function Control({clean,episodes,episodeId,onEpisodeChange,onAspectChange}:Omit<StageProps,'autoplay'>){
  const {d,s}=useStage()
  const snap=useSyncExternalStore(d.subscribe,d.get)
  const [hide,setHide]=useState(clean)
  const [settings,setSettings]=useState(false)
  const [scan,setScan]=useState(true)
  const [edge,setEdge]=useState(true)
  const [muted,setMuted]=useState(false)
  const [fx,setFx]=useState('auto')
  useEffect(()=>{
    const keyboard=(e:KeyboardEvent)=>{
      if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.isComposing)return
      const field=e.target as HTMLElement
      if(/INPUT|TEXTAREA/.test(field.tagName)) {
        if(e.key==='Escape')field.blur()
        return
      }
      if(field.tagName==='SELECT'&&e.key.startsWith('Arrow'))return
      const now=d.get()
      switch(e.code){
        case 'KeyH':setHide(v=>!v);setSettings(false);break
        case 'Space':d.play(!now.running);break
        case 'KeyR':if(e.shiftKey)setHide(true);d.seek(0,true);break
        case 'KeyF':fullscreen();break
        case 'ArrowLeft':d.seek(Math.max(0,now.scene-1));break
        case 'ArrowRight':d.seek(Math.min(d.show.scenes.length-1,now.scene+1));break
        default:return
      }
      e.preventDefault()
    }
    window.addEventListener('keydown',keyboard)
    return ()=>window.removeEventListener('keydown',keyboard)
  },[d])
  useLayoutEffect(()=>{
    const film=document.getElementById('film')!
    film.classList.toggle('clean',hide)
    film.classList.toggle('running',snap.running)
    film.classList.toggle('scan',scan)
    film.classList.toggle('edge',edge)
  },[hide,scan,edge,snap.running])
  if(hide)return null
  return <div className="hud" onPointerDown={()=>{if(document.activeElement instanceof HTMLElement)document.activeElement.blur()}}>
    <div className="transport">
      <button className="play" title="空格" onClick={()=>d.play(!snap.running)}>
        {snap.running?'Ⅱ 暂停':snap.done?'▶ 再播':'▶ 播放'}</button>
      <button title="从头播放 (R)" onClick={()=>d.seek(0,true)}>↻ 重播</button>
      <span className="counter">{time(snap.time)} / {time(d.duration)}</span>
      <select aria-label="播放倍速" value={snap.speed} onChange={e=>{d.speed(Number(e.target.value) as Speed);e.target.blur()}}>
        {[1,2,4].map(v=><option key={v} value={v}>{v}x</option>)}</select>
      {episodes&&episodes.length>1&&<select aria-label="选择剧集" value={episodeId??episodes[0].id} onChange={e=>{onEpisodeChange?.(e.target.value);e.target.blur()}}>
        {Array.from(new Set(episodes.map(e=>e.season))).map(seasonNum=>{
          const group=episodes.filter(e=>e.season===seasonNum)
          const cn=['','一','二','三','四','五','六','七'][seasonNum]??String(seasonNum)
          return <optgroup key={seasonNum} label={`第${cn}季 · ${group[0].seasonTitle} (${group[0].era})`}>
            {group.map(ep=><option key={ep.id} value={ep.id}>{ep.code}　{ep.title}</option>)}
          </optgroup>
        })}
      </select>}
      <select aria-label="选择幕" value={snap.scene} onChange={e=>{d.seek(+e.target.value);e.target.blur()}}>
        {d.show.scenes.map((a,i)=><option key={a.title} value={i}>{'0'+(i+1)}　{a.title}</option>)}</select>
      <select aria-label="选择画幅" title="切换画幅并重置本幕" value={s.aspect} onChange={e=>{const next=e.target.value as Aspect;d.aspect(next);onAspectChange?.(next);e.target.blur()}}>
        <option value="classic">4:3</option>
        <option value="wide">16:9</option>
        <option value="tall">9:16</option>
      </select>
      <button onClick={()=>setSettings(!settings)}>滤镜 ▾</button>
      <button title="切换声音" onClick={()=>{d.audio.mute(!muted);setMuted(!muted)}}>{muted?'已静音':'声音'}</button>
      <button onClick={fullscreen} title="全屏 (F)">全屏</button>
      <button onClick={()=>setHide(true)} title="隐藏或显示控制条 (H)">隐藏 H</button>
      <i style={{width:(snap.time/d.duration)*100+'%'}}/>
    </div>
    {settings&&<div className="settings">
      <label><input type="checkbox" checked={scan} onChange={e=>setScan(e.target.checked)}/>CRT 扫描线</label>
      <label><input type="checkbox" checked={edge} onChange={e=>setEdge(e.target.checked)}/>暗角</label>
      <select value={fx} aria-label="故障效果" onChange={e=>{
        const v=e.target.value;setFx(v);d.setFx(v==='auto'?null:Number(v) as Glitch)
      }}>
        <option value="auto">跟随剧本</option><option value="0">关闭故障</option>
        <option value="1">1 色差抖动</option><option value="2">2 局部撕裂</option><option value="3">3 画面丢帧</option>
      </select>
    </div>}
    {d.issues.length>0&&!snap.fault&&<div className="preflight" role="status">剧本预检提示：{d.issues[0].message}</div>}
    {snap.fault&&<div role="alert">{snap.fault}　请重播或重新选幕</div>}
  </div>
}
function SceneFrame(){
  const {s}=useStage()
  const d=useDirector()
  const world=useRef<HTMLDivElement>(null)
  const frame=useRef<HTMLDivElement>(null)
  const sizesFor=sizes[s.aspect]
  const {width,height,frameWidth,frameHeight}=sizesFor
  useLayoutEffect(()=>{
    const resize=()=>{
      if(frame.current)frame.current.style.transform='scale('+Math.min(innerWidth/frameWidth,innerHeight/frameHeight)+')'
    }
    resize();window.addEventListener('resize',resize)
    return ()=>window.removeEventListener('resize',resize)
  },[frameWidth,frameHeight])
  useLayoutEffect(()=>{
    d.attach(world.current!)
    return ()=>d.dispose()
  },[d])
  return <div id="film" ref={frame} style={{width:frameWidth,height:frameHeight}}>
    <div className="raster" style={{width,height,transform:'scale('+frameWidth/width+')'}}>
      <div className="signal"><div className="world" ref={world}><Desktop/></div></div>
    </div>
    <div className="vignette"/><div className="scanlines"/>
  </div>
}
export function Stage({clean,autoplay,episodes,episodeId,onEpisodeChange,onAspectChange}:StageProps){
  const d=useDirector()
  useEffect(()=>{
    if(autoplay)d.play(true)
    const unlock=()=>{if(d.get().running)d.audio.unlock()}
    window.addEventListener('pointerdown',unlock)
    return ()=>window.removeEventListener('pointerdown',unlock)
  },[autoplay,d])
  return <><Symbols/><Filters/><main><SceneFrame/></main><Control clean={clean} episodes={episodes} episodeId={episodeId} onEpisodeChange={onEpisodeChange} onAspectChange={onAspectChange}/></>
}
