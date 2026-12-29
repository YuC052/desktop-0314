import { flushSync } from 'react-dom'
import { AudioBus } from '../audio/AudioBus'
import { Clock, Cut } from './clock'
import { Camera, Pointer, Surface } from './motion'
import { strokes } from './ime'
import { Store } from './store'
import { validateShow, type ValidationIssue } from './validate'
import type { Action,Aspect,Glitch,Page,Show,Snapshot,Sound,Speed } from './types'

export class Director {
  readonly store:Store
  readonly clock=new Clock()
  readonly audio=new AudioBus()
  readonly duration:number
  readonly starts:number[]=[]
  readonly issues:ValidationIssue[]
  camera!:Camera
  pointer!:Pointer
  private surface!:Surface
  private root!:HTMLElement
  private status:Snapshot={running:false,time:0,speed:1,scene:0,done:false,fault:''}
  private listeners=new Set<()=>void>()
  private lastPaint=-1
  private manualGlitch:Glitch|null=null
  private audioTime=0
  private lastFrame=0
  private nav=0
  private started=false
  constructor(readonly show:Show,aspect:Aspect) {
    this.store=new Store(show,aspect)
    this.duration=show.scenes.reduce((sum,scene)=>{this.starts.push(sum);return sum+scene.duration},0)
    this.issues=validateShow(show)
  }
  subscribe=(fn:()=>void)=>{this.listeners.add(fn);return ()=>{this.listeners.delete(fn)}}
  get=()=>this.status
  private update(changes:Partial<Snapshot>) {
    this.status={...this.status,...changes}
    this.listeners.forEach(fn=>fn())
  }
  attach(root:HTMLElement) {
    this.root=root
    this.surface=new Surface(root)
    this.camera=new Camera(this.surface,this.clock)
    this.pointer=new Pointer(this.surface,this.clock)
    this.clock.onFrame=this.paint
    this.clock.attach()
    this.paint(0)
  }
  dispose(){this.clock.detach();this.audio.dispose();this.nav++}
  private paint=(now:number)=>{
    const s=this.store.get()
    const t=Math.min(now,this.duration)
    const delta=Math.max(0,t-this.lastFrame)/1000
    this.lastFrame=t
    if(s.playing&&!s.stuck)this.audioTime+=delta
    this.audio.tape(s.playing,s.stuck,this.audioTime,t)
    this.pointer.render(t)
    this.camera.render(t)
    const root=this.root
    root.style.setProperty('--flash',Math.floor(t/365)%2?'0.12':'1')
    root.style.setProperty('--blink',Math.floor(t/510)%2?'0':'1')
    if(s.shake) {
      root.style.setProperty('--sx',Math.round(Math.sin(t*.13)*6)+'px')
      root.style.setProperty('--sy',Math.round(Math.sin(t*.071)*5)+'px')
    }
    const level=this.manualGlitch??s.glitch
    this.clock.dropFrames=level===3
    const frame=root.parentElement!
    frame.dataset.fx=String(level)
    if(level>0) {
      frame.style.setProperty('--jitter',Math.round(Math.sin(t*.091)*(level===2?3:1))+'px')
      const cut=document.getElementById('tear-band')
      cut?.setAttribute('y',String(Math.floor((Math.sin(t*.032)+1)*37)+4)+'%')
    }
    if(Math.abs(t-this.lastPaint)>=60||!this.clock.running||t===0) {
      this.lastPaint=t
      this.update({time:t})
      this.renderPlayer(t)
    }
  }
  renderPlayer(t=this.clock.now) {
    const s=this.store.get()
    const player=this.root?.querySelector<HTMLElement>('#player')
    if(!player)return
    const {lyrics,length}=this.show.assets.track
    const elapsed=this.audioTime%length
    const mins=Math.floor(elapsed/60),secs=Math.floor(elapsed%60)
    const display=player.querySelector('.led-time')
    if(display)display.textContent=String(mins).padStart(2,'0')+':'+String(secs).padStart(2,'0')
    player.style.setProperty('--song',elapsed/length*100+'%')
    const line=lyrics.reduce((n,[at],index)=>elapsed>=at?index:n,0)
    const words=player.querySelector<HTMLElement>('.lyrics-list')
    if(words) words.style.transform='translateY('+(-line*18)+'px)'
    player.querySelectorAll<HTMLElement>('.eq i').forEach((bar,i)=>{
      const a=(s.stuck?t%211:this.audioTime*1000)*.017
      const h=4+15*Math.abs(Math.sin(a*.32+i*.18))*(.5+.45*Math.cos(a*1.8+i*3.3))+
        6*Math.abs(Math.cos(a*.51+i*.74))
      bar.style.height=(s.playing?Math.round(h):2)+'px'
    })
  }
  paintNow(){this.paint(this.clock.now)}
  setFx(value:Glitch|null){this.manualGlitch=value;this.paint(this.clock.now)}
  play(value:boolean) {
    if(value&&(!this.started||this.status.done||this.status.fault)){this.seek(0,true);return}
    this.clock.play(value)
    this.audio.transport(value,this.clock.speed)
    if(value)this.audio.unlock()
    this.update({running:value})
    this.paint(this.clock.now)
  }
  speed(value:Speed) {
    this.clock.speed=value
    this.audio.transport(this.clock.running,value)
    this.update({speed:value})
  }
  aspect(aspect:Aspect){
    if(aspect===this.store.get().aspect)return
    if(!this.started){
      flushSync(()=>this.store.fit(aspect))
      this.pointer.home();this.paint(0)
    }else this.seek(this.status.scene,this.status.running,aspect)
  }
  seek(index:number,run=this.status.running,aspect=this.store.get().aspect) {
    if(!this.show.scenes[index])return
    this.started=true
    this.clock.clear()
    this.clock.play(false)
    this.nav++
    this.audio.clear(this.clock.now)
    this.audio.resetRecording()
    this.audio.transport(run,this.clock.speed)
    if(run)this.audio.unlock()
    this.audioTime=this.lastFrame=0;this.lastPaint=-1
    flushSync(()=>this.store.reset(aspect))
    this.pointer.home()
    this.pointer.setTremor(this.show.assets.desktopProfile?.typingHabit.baseTremor ?? 0)
    this.camera=new Camera(this.surface,this.clock)
    this.camera.render(0)
    this.update({scene:index,running:run,time:this.starts[index],done:false,fault:''})
    void this.queue(index,this.clock.generation).catch((e:unknown)=>{
      if(e instanceof Cut)return
      this.clock.skip=false
      this.play(false)
      this.update({fault:e instanceof Error?e.message:String(e)})
    })
  }
  private async queue(first:number,token:number) {
    const clock=this.clock
    for(let i=0;i<this.show.scenes.length;i++){
      if(token!==clock.generation)throw new Cut()
      clock.skip=i<first
      if(i===first){
        clock.play(this.status.running)
        this.paint(clock.now)
      }
      if(!clock.skip)this.update({scene:i})
      const scene=this.show.scenes[i]
      for(const action of scene.actions) {
        const before=clock.cursor, state=this.store.get()
        await this.perform(action,token)
        if(token!==clock.generation)throw new Cut()
        if(clock.skip&&state.playing&&!state.stuck)this.audioTime+=(clock.cursor-before)/1000
      }
      const left=this.starts[i]+scene.duration-clock.cursor
      if(left<0)throw Error(scene.title+' 超出幕长 '+(-left)+'ms')
      await clock.wait(left)
      if(token!==clock.generation)throw new Cut()
      if(clock.skip){
        const s=this.store.get()
        if(s.playing&&!s.stuck)this.audioTime+=left/1000
        this.lastFrame=clock.now
      }
    }
    this.play(false)
    this.audio.clear(this.duration)
    this.update({done:true,time:this.duration})
  }
  private sound(key:Sound){ if(!this.clock.skip)this.audio.play(key,false,this.clock.now) }
  // Ensure a buddy target is visible even if the viewer switched QQ tabs or folded groups while paused.
  private ensureTarget(selector:string) {
    const match=/^#friend-([a-z0-9_-]+)$/i.exec(selector)
    if(!match)return
    const s=this.store.get()
    const groupIndex=this.show.assets.groups.findIndex(g=>g.friends.some(f=>f.id===match[1]))
    const needsTab=s.qqTab!==0
    const needsUnfold=groupIndex>=0&&s.folded[groupIndex]
    if(needsTab||needsUnfold) {
      flushSync(()=>this.store.patch({
        qqTab:0,
        folded:needsUnfold?s.folded.map((v,i)=>i===groupIndex?false:v):s.folded
      }))
    }
  }
  // Commit before measuring a new selector. Cursor and camera stay outside React.
  private async perform(a:Action,token:number) {
    const store=this.store,s=store.get(),c=this.clock
    const patch=(delta:Parameters<Store['patch']>[0])=>flushSync(()=>store.patch(delta))
    switch(a[0]){
      case 'wait':return c.wait(a[1])
      case 'sound':return this.sound(a[1])
      case 'move':this.ensureTarget(a[1]);return this.pointer.move(a[1],a[2],a[3],a[4])
      case 'hijack':
        this.ensureTarget(a[1])
        patch({hijacked:true})
        try { return await this.pointer.hijack(a[1],a[2],a[3],a[4]) }
        finally { if(c.generation===token)patch({hijacked:false}) }
      case 'click':this.sound(a[1]==='double'?'double':'click');return this.pointer.press(a[1]==='double')
      case 'focus':this.ensureTarget(a[1]);return this.camera.focus(a[1],{scale:a[2],duration:a[3],ease:a[4]})
      case 'reset':return this.camera.reset(a[1])
      case 'clock':return patch({clock:a[1]})
      case 'scroll':return c.tween(a[2],p=>flushSync(()=>store.scroll(s.web.scroll+(a[1]-s.web.scroll)*p*p*(3-2*p))))
      case 'navigate':{
        this.nav++
        flushSync(()=>store.navigate(a[1],0))
        return c.tween(a[2],p=>patch({web:{...store.get().web,progress:p}}))
      }
      case 'open':return flushSync(()=>store.open(a[1]))
      case 'close':return flushSync(()=>store.close(a[1]))
      case 'chat':return flushSync(()=>store.chat(a[1]))
      case 'alert':case 'message':
        this.sound('qq')
        return patch({messages:[...s.messages,a[1]],unread:a[0]==='alert'?a[1].from:s.unread})
      case 'silentMessage':
        return patch({messages:[...s.messages,a[1]]})
      case 'oicqToast':
        return patch({oicqToast:a[1]})
      case 'stageSub':
        return patch({stageSub:a[1]})
      case 'pointerFreeze':
        this.pointer.setFrozen(a[1])
        return
      case 'ip':return patch({ip:a[1]})
      case 'shake':
        patch({shake:true});await c.wait(a[1]);if(c.generation===token)patch({shake:false});return
      case 'type':
        patch({typing:true})
        for(const k of strokes(a[1], a[2])){
          if(token!==c.generation)throw new Cut()
          if(k.sound)this.sound('key')
          const chars=Array.from(store.get().draft)
          if(k.erase)chars.pop()
          patch({ime:k.ime,draft:chars.join('')+(k.append??'')})
          await c.wait(k.wait)
        }
        return
      case 'send':return flushSync(()=>{store.send();store.patch({typing:false})})
      case 'zoom':{
        const [,zoom,x,y,ms]=a
        return c.tween(ms,p=>patch({photo:{x,y,zoom:s.photo.zoom+(zoom-s.photo.zoom)*p*p*(3-2*p)}}))
      }
      case 'tape':return patch({stuck:a[1]})
      case 'play':return patch({playing:a[1]})
      case 'glitch':return patch({glitch:a[1]})
      case 'error':this.sound('error');return flushSync(()=>store.error(a[1],a[2]))
      case 'av':
        this.sound('alarm')
        return flushSync(()=>store.avAlert(a[1].title,a[1].detail,{threat:a[1].threat,file:a[1].file,level:a[1].level}))
      case 'notepad':
        return patch({notepad:{...store.get().notepad,text:a[1],file:a[2]??store.get().notepad.file,typing:false}})
      case 'notepadType':{
        const chars=Array.from(a[1])
        const stepMs=Math.max(20,a[2]??95)
        patch({notepad:{...store.get().notepad,typing:true}})
        for(const ch of chars){
          if(token!==c.generation)throw new Cut()
          if(ch.trim())this.sound('key')
          const cur=store.get().notepad
          patch({notepad:{...cur,text:cur.text+ch,typing:true}})
          await c.wait(stepMs)
        }
        if(token===c.generation)patch({notepad:{...store.get().notepad,typing:false}})
        return
      }
      case 'cmd':
        return patch({cmd:{text:a[1],typing:false}})
      case 'cmdLine':
        return patch({cmd:{...store.get().cmd,text:store.get().cmd.text+a[1]}})
      case 'cmdType':{
        const chars=Array.from(a[1])
        const stepMs=Math.max(20,a[2]??68)
        patch({cmd:{...store.get().cmd,typing:true}})
        for(const ch of chars){
          if(token!==c.generation)throw new Cut()
          if(ch.trim())this.sound('key')
          const cur=store.get().cmd
          patch({cmd:{text:cur.text+ch,typing:true}})
          await c.wait(stepMs)
        }
        if(token===c.generation)patch({cmd:{...store.get().cmd,typing:false}})
        return
      }
      case 'lanHost':{
        const cur=store.get().lan
        const idx=cur.hosts.findIndex(h=>h.id===a[1].id)
        const hosts=idx>=0?cur.hosts.map((h,i)=>i===idx?{...a[1]}:h):[...cur.hosts,{...a[1]}]
        return patch({lan:{...cur,hosts}})
      }
      case 'lanMsg':{
        this.sound('lan')
        const cur=store.get().lan
        return patch({lan:{...cur,messages:[...cur.messages,{...a[1]}]}})
      }
      case 'mailReceive':{
        this.sound('lan')
        const cur=store.get().mail
        const nextItem={...a[1],body:[...a[1].body],unread:a[1].unread??true}
        return patch({mail:{...cur,items:[nextItem,...cur.items.filter(m=>m.id!==nextItem.id)]}})
      }
      case 'mailSelect':{
        const cur=store.get().mail
        return patch({
          mail:{
            selectedId:a[1],
            items:cur.items.map(m=>m.id===a[1]?{...m,unread:false}:m)
          }
        })
      }
      case 'radioState':{
        const cur=store.get().radio
        return patch({
          radio:{
            ...cur,
            listeners:a[1].listeners??cur.listeners,
            live:a[1].live??cur.live,
            micMuted:a[1].micMuted??cur.micMuted
          }
        })
      }
      case 'radioPost':{
        this.sound('radio')
        const cur=store.get().radio
        return patch({radio:{...cur,posts:[{...a[1]},...cur.posts]}})
      }
      case 'hisQuery':{
        const chars=Array.from(a[1])
        const stepMs=Math.max(20,a[2]??66)
        patch({his:{...store.get().his,query:'',typing:true}})
        for(const ch of chars){
          if(token!==c.generation)throw new Cut()
          if(ch.trim())this.sound('key')
          const cur=store.get().his
          patch({his:{...cur,query:cur.query+ch,typing:true}})
          await c.wait(stepMs)
        }
        if(token===c.generation){
          this.sound('printer')
          patch({his:{...store.get().his,typing:false}})
        }
        return
      }
      case 'hisAdd':{
        this.sound(a[1].eerie?'beeper':'printer')
        const cur=store.get().his
        const nextRec={...a[1],notes:[...a[1].notes]}
        return patch({
          his:{
            ...cur,
            records:[nextRec,...cur.records.filter(r=>r.id!==nextRec.id)],
            selectedId:nextRec.id
          }
        })
      }
      case 'hisSelect':{
        const cur=store.get().his
        return patch({his:{...cur,selectedId:a[1]}})
      }
      case 'tremor':
        this.pointer.setTremor(a[1])
        return patch({tremor:a[1]})
      case 'explorerFolder':
        return flushSync(()=>store.openFolder(a[1]))
      case 'explorerSelect':{
        const cur=store.get().explorer
        return patch({explorer:{...cur,selectedId:a[1]}})
      }
      case 'explorerView':{
        const cur=store.get().explorer
        return patch({explorer:{...cur,viewMode:a[1]}})
      }
      case 'viewerMedia':
        return patch({viewer:a[1],photo:{x:.5,y:.5,zoom:1}})
      case 'stationQuery':{
        const chars=Array.from(a[1])
        const stepMs=Math.max(20,a[2]??66)
        patch({station:{...store.get().station,query:'',typing:true}})
        for(const ch of chars){
          if(token!==c.generation)throw new Cut()
          if(ch.trim())this.sound('key')
          const cur=store.get().station
          patch({station:{...cur,query:cur.query+ch,typing:true}})
          await c.wait(stepMs)
        }
        if(token===c.generation){
          this.sound('printer')
          patch({station:{...store.get().station,typing:false}})
        }
        return
      }
      case 'stationUpdate':{
        const cur=store.get().station
        return patch({station:{...cur,...a[1]}})
      }
      case 'stationPlayhead':{
        const from=store.get().station.audioPlayhead ?? 0
        const to=a[1]
        return c.tween(a[2],p=>{
          const cur=store.get().station
          patch({station:{...cur,audioPlayhead:from+(to-from)*p}})
        })
      }
      case 'osTheme':
        return patch({osTheme:a[1]})
      case 'voiceCall':
        return patch({voiceCall:a[1]})
      case 'dialupUpdate':{
        const cur=store.get().dialup
        return patch({dialup:{...cur,...a[1]}})
      }
      case 'postofficeUpdate':{
        const cur=store.get().postoffice
        return patch({postoffice:{...cur,...a[1]}})
      }
      case 'postofficePlayhead':{
        const from=store.get().postoffice.playhead
        const to=a[1]
        return c.tween(a[2],p=>{
          const cur=store.get().postoffice
          patch({postoffice:{...cur,playhead:from+(to-from)*p}})
        })
      }
      case 'postofficeFax':{
        const from=store.get().postoffice.faxFeed
        const to=a[1]
        return c.tween(a[2],p=>{
          const cur=store.get().postoffice
          patch({postoffice:{...cur,faxFeed:from+(to-from)*p}})
        })
      }
      case 'postofficeMeter':{
        const key=a[1]==='mic'?'micLevel':'lineLevel'
        const from=store.get().postoffice[key]
        const to=a[2]
        return c.tween(a[3],p=>{
          const cur=store.get().postoffice
          patch({postoffice:{...cur,[key]:Math.round(from+(to-from)*p)}})
        })
      }
      case 'blackout':return patch({blackout:a[1]})
      case 'bsod':
        if(a[1])this.sound('bsod')
        return patch({bsod:a[1],playing:a[1]?false:s.playing,stuck:a[1]?false:s.stuck})
      case 'titlecard':return patch({titlecard:a[1]})
    }
  }
  browse(page:Page,index?:number) {
    const token=++this.nav
    this.store.navigate(page,0,index)
    const start=performance.now()
    const load=(now:number)=>{
      if(token!==this.nav)return
      const progress=Math.min(1,(now-start)/650)
      this.store.patch({web:{...this.store.get().web,progress}})
      if(progress<1)requestAnimationFrame(load)
    }
    requestAnimationFrame(load)
  }
  stopLoad(){this.nav++;this.store.patch({web:{...this.store.get().web,progress:1}})}
}
