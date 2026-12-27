import { useLayoutEffect } from 'react'
import { useStage } from '../context'
import { XPWindow } from '../xp/Window'
import { Icon } from '../xp/Icon'
import { clamp } from '../../engine/layout'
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
  function set(amt:number,px=x,py=y) {
    const z=clamp(amt,1,6)
    store.patch({photo:{zoom:z,x:z===1 ? .5 :px,y:z===1 ? .5 :py}})
  }
  const dx=clamp(.5-x*zoom,1-zoom,0), dy=clamp(.5-y*zoom,1-zoom,0)
  return <XPWindow id="viewer" title={assets.photo.name+' - Windows 图片和传真查看器'}>
    <div className="photo-area" onWheel={e=>set(zoom+(e.deltaY>0?-.4:.4))}>
      <div className="photo-hold" style={{transform:'translate('+dx*100+'%,'+dy*100+'%) scale('+zoom+')'}}>
        <img id="photo-image" draggable="false" src={assets.photo.src} alt={assets.photo.name} onClick={e=>{
          const b=e.currentTarget.getBoundingClientRect()
          set(zoom>=5?1:zoom*1.65,(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height)
        }}/><span>{assets.photo.date}</span>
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
