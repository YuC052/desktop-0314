import type { Clock } from './clock'
import { clamp } from './layout'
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
    // Prevent whole-window focus shots from cropping horizontally in narrow 9:16 portrait viewports.
    const maxWindowScale=box.isWindow ? Math.max(1, (w-pad*2)/Math.max(1, box.width)) : 6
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
export class Pointer {
  private at:Point={x:0,y:0}
  private el:HTMLElement
  constructor(private surface:Surface, private clock:Clock) {
    this.el=surface.root.querySelector<HTMLElement>('.ghost')!
    this.home()
  }
  home() {
    this.at={x:this.surface.width*.57,y:this.surface.height*.46}
    this.el.classList.remove('down','hijacked')
    this.render(0)
  }
  move(selector:string,duration:number,x?:number,y?:number) {
    const start=this.at, end=this.surface.target(selector,x,y)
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
      this.render(this.clock.now)
    })
  }
  // Eerie cursor hijack: fights user resistance in the first third, then snaps forcefully to target.
  async hijack(selector:string,duration:number,x?:number,y?:number) {
    const start=this.at, end=this.surface.target(selector,x,y)
    const token=this.clock.generation
    this.el.classList.add('hijacked')
    try {
      await this.clock.tween(duration,t=>{
        const resist=t<.32 ? -Math.sin(t/.32*Math.PI)*.09 : 0
        const snap=curve.out(clamp((t-.18)/.82,0,1))
        const p=clamp(snap+resist, -0.08, 1)
        const tremor=Math.sin(t*58)*(1-t)*9.5
        const tremorY=Math.cos(t*43)*(1-t)*7.5
        this.at={x:mix(start.x,end.x,p)+tremor, y:mix(start.y,end.y,p)+tremorY}
        this.render(this.clock.now)
      })
    } finally {
      if(token===this.clock.generation) this.el.classList.remove('hijacked')
    }
  }
  render(t:number){
    const x=this.at.x+Math.sin(t*.024)*.32+Math.cos(t*.013)*.35
    const y=this.at.y+Math.sin(t*.019)*.42
    this.el.style.transform='translate('+x+'px,'+y+'px)'
  }
  async press(double=false) {
    const token=this.clock.generation
    for(let i=0;i<(double?2:1);i++){
      this.el.classList.add('down')
      await this.clock.wait(64)
      if(token!==this.clock.generation) return
      this.el.classList.remove('down')
      await this.clock.wait(65)
      if(token!==this.clock.generation) return
    }
  }
}
