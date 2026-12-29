import type { Clock } from './clock'
import { barHeight, clamp } from './layout'
import type { Ease, Point } from './types'

const mix = (a:number,b:number,p:number)=>a+(b-a)*p
const curve:Record<Ease,(p:number)=>number> = {
  linear:p=>p,
  inOut:p=>p*p*(3-2*p),
  slow:p=>p*p*p*(p*(p*6-15)+10),
  out:p=>1-(1-p)**3
}
export interface TargetBox extends Point { left: number; top: number; width: number; height: number; isWindow: boolean }
export class Surface {
  constructor(readonly root:HTMLElement) {}
  get width(){return this.root.offsetWidth}
  get height(){return this.root.offsetHeight}
  targetBox(selector:string, x=.5, y=.5):TargetBox {
    const element=this.root.querySelector(selector)
    if (!element || !element.getClientRects().length) throw Error('找不到舞台目标 '+selector)
    const local=element.getBoundingClientRect(), world=this.root.getBoundingClientRect()
    const sx=this.width/world.width, sy=this.height/world.height
    const left=(local.left-world.left)*sx, top=(local.top-world.top)*sy
    const width=local.width*sx, height=local.height*sy
    return {x:left+width*x, y:top+height*y, left, top, width, height, isWindow:element.classList.contains('window')}
  }
  target(selector:string, x=.5, y=.5):Point {
    const box=this.targetBox(selector,x,y)
    return {x:box.x,y:box.y}
  }
}
interface Shot { scale:number; duration?:number; ease?:Ease; x?:number; y?:number }
export class Camera {
  private pose = {x:0,y:0,scale:1}
  constructor(private surface:Surface, private clock:Clock){}
  focus(selector:string, {scale,duration=1100,ease='inOut',x,y}:Shot) {
    const {width:w,height:h}=this.surface
    const box=this.surface.targetBox(selector,x??.5,y??.5)
    const pad=14
    // Prevent whole-window focus shots from cropping horizontally or vertically in 4:3, 16:9, or 9:16 viewports.
    const maxWindowScale=box.isWindow
      ? Math.max(1, Math.min((w-pad*2)/Math.max(1, box.width), (h-barHeight-pad*2)/Math.max(1, box.height)))
      : 6
    const s=clamp(Math.min(scale, maxWindowScale),1,6)
    // If a sub-element is wider/taller than the zoomed viewport (e.g. #draft in 9:16),
    // keep its leading edge visible rather than cropping typed text & IME off-screen.
    const desiredX=x===undefined&&!box.isWindow&&box.width*s>w-pad*2 ? -(box.left-pad)*s : w/2-box.x*s
    const desiredY=y===undefined&&!box.isWindow&&box.height*s>h-pad*2 ? -(box.top-pad)*s : h/2-box.y*s
    return this.to({scale:s,x:clamp(desiredX,w-w*s,0),y:clamp(desiredY,h-h*s,0)},duration,ease)
  }
  reset(duration=970){return this.to({x:0,y:0,scale:1},duration,'inOut')}
  private to(end:Point & {scale:number},duration:number,ease:Ease){
    const start=this.pose
    return this.clock.tween(duration,t=>{
      const p=curve[ease](t)
      this.pose={x:mix(start.x,end.x,p),y:mix(start.y,end.y,p),scale:mix(start.scale,end.scale,p)}
      this.render(this.clock.now)
    })
  }
  render(time:number){
    const {scale:s,x,y}=this.pose
    const {root,width:w,height:h}=this.surface
    const a=Math.min(1,(s-1)*1.75)
    const dx=clamp(x+a*(Math.sin(time*.002)*1.1+Math.sin(time*.007)*.22),w-w*s,0)
    const dy=clamp(y+a*Math.sin(time*.0024)*1.3,h-h*s,0)
    root.style.transform='translate('+dx+'px,'+dy+'px) scale('+s+')'
  }
}
const bezier=(a:number,b:number,c:number,d:number,t:number)=>
  (1-t)**3*a+3*t*(1-t)**2*b+3*t*t*(1-t)*c+t**3*d
// Both positions share the same virtual time. The first tug is one silhouette,
// then the inverted XP pointer tears out and the user's hand pulls back twice.
const pulls: [number,number,number][] = [
  // progress, white (hand), black (remote)
  [0,0,0], [.09,0,0], [.22,.42,.42], [.34,.035,.19],
  [.41,.01,.27], [.57,.60,.83], [.70,-.08,.54], [.77,0,.58],
  [.87,.015,1], [.92,0,1], [1,0,1]
]
export function struggle(start:Point,end:Point,t:number) {
  const i=pulls.findIndex(k=>k[0]>=t)
  const b=pulls[i<0?pulls.length-1:Math.max(1,i)], a=pulls[i<0?pulls.length-2:Math.max(0,i-1)]
  const u=curve.inOut(clamp((t-a[0])/(b[0]-a[0]),0,1))
  const hand=mix(a[1],b[1],u), machine=mix(a[2],b[2],u)
  const shake=Math.sin(t*56)*Math.sin(Math.PI*t)
  const x=mix(start.x,end.x,hand)+shake*3.1
  const y=mix(start.y,end.y,hand)+Math.sin(t*38)*Math.sin(Math.PI*t)*5.6
  return {
    hand:{x,y},
    machine:{x:mix(start.x,end.x,machine),y:mix(start.y,end.y,machine)},
    split:t>.235, pulling:hand<.11, arrived:machine>.985
  }
}
export class Pointer {
  private at:Point={x:0,y:0}
  private el:HTMLElement
  private remote:HTMLElement
  private aimed?:HTMLElement
  private forced?:HTMLElement
  private split=false
  private tremor=0
  private frozen=false
  setTremor(level:number) { this.tremor=clamp(level,0,1.5) }
  setFrozen(value:boolean) { this.frozen=value; this.render(this.clock.now) }
  private clearTarget() {
    this.aimed?.removeAttribute('data-aim')
    this.forced?.removeAttribute('data-aim')
    this.aimed=this.forced=undefined
    this.el.classList.remove('down')
    this.remote.classList.remove('split','down')
    this.split=false
  }
  private button(selector:string) {
    return this.surface.root.querySelector(selector)?.closest<HTMLElement>('button') ?? undefined
  }
  constructor(private surface:Surface, private clock:Clock) {
    this.el=surface.root.querySelector<HTMLElement>('.ghost.hand')!
    this.remote=surface.root.querySelector<HTMLElement>('.ghost.remote')!
    this.home()
  }
  home() {
    this.at={x:this.surface.width*.57,y:this.surface.height*.46}
    this.tremor=0
    this.frozen=false
    this.clearTarget()
    this.render(0)
  }
  move(selector:string,duration:number,x?:number,y?:number) {
    this.frozen=false
    const start=this.at, end=this.surface.target(selector,x,y)
    this.clearTarget()
    this.aimed=this.button(selector)
    const dx=end.x-start.x,dy=end.y-start.y,d=Math.hypot(dx,dy)
    const swing=Math.sin(this.clock.cursor*.01+dx)*Math.min(58,d*.14)
    const nx=-dy/(d||1), ny=dx/(d||1)
    const axis=(a:number,b:number,n:number,t:number)=>{
      const p=curve.inOut(Math.min(1,t/.91))
      const overshoot=(b-a)*Math.min(.025,5/(d||1))
      const tail=curve.inOut(clamp((t-.91)/.09,0,1))
      return bezier(a,mix(a,b,.28)+n*swing,mix(a,b,.78)+n*swing*.55,b+overshoot,p)-tail*overshoot
    }
    return this.clock.tween(duration,t=>{
      this.at={x:axis(start.x,end.x,nx,t),y:axis(start.y,end.y,ny,t)}
      if(t===1)this.aimed?.setAttribute('data-aim','hover')
      this.render(this.clock.now)
    })
  }
  // Stay split through the following click, then leave the real hand where
  // it resisted. Playback never operates the viewer's own system pointer.
  hijack(selector:string,duration:number,x?:number,y?:number) {
    const start=this.at,end=this.surface.target(selector,x,y)
    this.forced=this.button(selector)
    return this.clock.tween(duration,t=>{
      const path=struggle(start,end,t)
      this.at=path.hand
      this.split=path.split
      this.remote.classList.toggle('split',path.split)
      this.remote.style.transform='translate('+path.machine.x+'px,'+path.machine.y+'px)'
      if(path.pulling)this.aimed?.setAttribute('data-aim',t<.82?'held':'hover')
      else this.aimed?.removeAttribute('data-aim')
      if(path.arrived)this.forced?.setAttribute('data-aim','hover')
      this.render(this.clock.now)
    })
  }
  render(t:number){
    if(this.frozen){
      this.el.style.transform='translate('+this.at.x+'px,'+this.at.y+'px)'
      return
    }
    const tr=this.tremor
    const jx=tr>0?(Math.sin(t*.097)*1.45+Math.cos(t*.149)*1.1)*tr:0
    const jy=tr>0?(Math.cos(t*.113)*1.35+Math.sin(t*.171)*.85)*tr:0
    const x=this.at.x+Math.sin(t*.024)*.32+Math.cos(t*.013)*.35+jx
    const y=this.at.y+Math.sin(t*.019)*.42+jy
    this.el.style.transform='translate('+x+'px,'+y+'px)'
  }
  async press(double=false) {
    const token=this.clock.generation
    const actor=this.split?this.remote:this.el
    const target=this.split?this.forced:this.aimed
    for(let i=0;i<(double?2:1);i++){
      actor.classList.add('down')
      target?.setAttribute('data-aim','held')
      await this.clock.wait(64)
      if(token!==this.clock.generation) return
      actor.classList.remove('down')
      target?.setAttribute('data-aim','hover')
      await this.clock.wait(65)
      if(token!==this.clock.generation) return
    }
    this.clearTarget()
  }
}
