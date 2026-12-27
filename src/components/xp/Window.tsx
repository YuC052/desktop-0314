import type { PointerEvent,ReactNode } from 'react'
import type { AppId,Box,Dialog,Point } from '../../engine/types'
import { barHeight,clamp,sizes } from '../../engine/layout'
import { useStage } from '../context'
import { Icon } from './Icon'

function drag(e:PointerEvent<HTMLElement>,box:Box,move:(p:Point)=>void){
  if(e.button!==0 || (e.target as Element).closest('button'))return
  const node=e.currentTarget
  const root=node.closest<HTMLElement>('.world')!
  const scale=root.getBoundingClientRect().width/root.offsetWidth
  const startX=e.clientX,startY=e.clientY
  node.setPointerCapture(e.pointerId)
  node.onpointermove=ev=>{
    const x=clamp(box.x+(ev.clientX-startX)/scale,32-box.w,root.offsetWidth-38)
    const y=clamp(box.y+(ev.clientY-startY)/scale,0,root.offsetHeight-barHeight-24)
    move({x:Math.round(x),y:Math.round(y)})
  }
  node.onlostpointercapture=()=>{node.onpointermove=null}
}

interface WindowProps {id:AppId;title:string;children:ReactNode;skin?:string;fixed?:boolean}
export function XPWindow({id,title,children,skin='',fixed}:WindowProps){
  const {s,store}=useStage()
  const p=s.windows[id],active=p.z===store.front()
  const stage=sizes[s.aspect]
  const max=()=>{if(!fixed)store.pane(id,{max:!p.max})}
  const pos=p.max?{left:0,top:0,width:stage.width,height:stage.height-barHeight}:
    {left:p.x,top:p.y,width:p.w,height:p.h}
  return <section id={id} className={['window',skin,active?'active':'inactive',p.max?'max':'',s.shake&&id==='chat'?'shake':''].join(' ')}
    hidden={!p.open||p.mini} style={{...pos,zIndex:p.z}}
    onPointerDown={()=>{if(!active)store.open(id)}}>
    <div className="caption" onDoubleClick={e=>{if(!(e.target as Element).closest('button'))max()}}
      onPointerDown={e=>{if(!p.max)drag(e,p,point=>store.pane(id,point))}}>
      <Icon name={id==='chat'?'qq':id}/><b>{title}</b>
      <div className="caption-controls">
        <button aria-label="最小化" className="min" onClick={()=>store.pane(id,{mini:true})}/>
        {!fixed&&<button aria-label={p.max?'还原':'最大化'} className={p.max?'restore':'maximize'} onClick={max}/>}
        <button aria-label="关闭" className="close" onClick={()=>store.close(id)}/>
      </div>
    </div>
    <div className="window-body">{children}</div>
  </section>
}
export function ErrorDialog({data}:{data:Dialog}){
  const {s,store}=useStage()
  const box={x:data.x,y:data.y,w:354,h:145}
  const close=()=>store.dialog(data.id)
  return <article className={'window dialog '+(data.z===store.front()?'active':'inactive')}
    style={{top:data.y,left:data.x,width:box.w,height:box.h,zIndex:data.z}}
    onPointerDown={()=>{if(data.z!==store.front())store.dialog(data.id,{z:s.top+1})}}>
    <div className="caption" onPointerDown={e=>drag(e,box,pos=>store.dialog(data.id,pos))}>
      <b>{data.title}</b><div className="caption-controls"><button className="close" aria-label="关闭错误" onClick={close}/></div>
    </div>
    <div className="window-body">
      <div className="error-desc"><Icon name="error" size={37}/><span>{data.text}</span></div>
      <button className="xp-btn primary" onClick={close}>确定</button>
    </div>
  </article>
}
