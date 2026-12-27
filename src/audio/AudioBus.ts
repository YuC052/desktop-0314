import type { Sound,Speed } from '../engine/types'
const durations:Record<Sound,number>={key:.105,click:.09,double:.24,knock:.85,qq:.47,error:.68,noise:.59,tape:4}
type Route={node:AudioBufferSourceNode;gain:GainNode}
export class AudioBus {
  private ctx?:AudioContext
  private master?:GainNode
  private buffers=new Map<Sound,AudioBuffer>()
  private active=new Set<AudioBufferSourceNode>()
  private reel?:Route
  private speed:Speed=1
  private muted=false
  private running=false
  private playing=false
  private stuck=false
  private offset=0
  unlock() {
    if(!this.ctx && window.AudioContext) {
      const ctx=this.ctx=new AudioContext()
      this.master=ctx.createGain()
      this.master.gain.value=this.muted?0:.64
      this.master.connect(ctx.destination)
      for(const name of Object.keys(durations) as Sound[]) this.buffers.set(name,synth(ctx,name))
      void this.overrides(ctx)
    }
    if(this.running) {void this.ctx?.resume(); if(!this.reel)this.syncReel()}
  }
  private async overrides(ctx:AudioContext){
    if(location.protocol==='file:')return
    try {
      const list:string[]=await (await fetch('./sfx/index.json')).json()
      await Promise.all([...this.buffers.keys()].map(async key=>{
        const file=list.find(n=>n.split('.')[0].toLowerCase()===key)
        if(!file)return
        try{
          const res=await fetch('./sfx/'+encodeURIComponent(file))
          if(!res.ok)return
          this.buffers.set(key,await ctx.decodeAudioData(await res.arrayBuffer()))
          if(key==='tape')this.syncReel()
        }catch{ /* Keep the synthesized sound on decoding failure. */ }
      }))
    } catch { /* No external sound bank. */ }
  }
  private source(name:Sound):Route|undefined{
    const ctx=this.ctx,buffer=this.buffers.get(name)
    if(!ctx||!buffer||!this.master)return
    const node=ctx.createBufferSource(),gain=ctx.createGain()
    node.buffer=buffer
    node.playbackRate.value=this.speed
    node.connect(gain).connect(this.master)
    return {node,gain}
  }
  play(name:Sound){
    if(!this.running)return
    const route=this.source(name)
    if(!route)return
    const {node,gain}=route
    gain.gain.value=name==='key'? .56 :name==='error'? .54 : .78
    this.active.add(node)
    node.onended=()=>{this.active.delete(node);node.disconnect();gain.disconnect()}
    node.start()
  }
  mute(value:boolean){this.muted=value;if(this.master)this.master.gain.value=value?0:.64}
  transport(running:boolean,speed:Speed){
    this.running=running;this.speed=speed
    if(running)void this.ctx?.resume()
    else if(this.ctx)void this.ctx.suspend()
    for(const n of this.active)n.playbackRate.value=speed
    if(this.reel)this.reel.node.playbackRate.value=speed*(this.stuck? .63 :1)
  }
  tape(playing:boolean,stuck:boolean,offset:number){
    this.offset=offset
    if(this.playing===playing && this.stuck===stuck && (!!this.reel===playing))return
    this.playing=playing;this.stuck=stuck;this.syncReel()
  }
  private syncReel(){
    if(this.reel){
      this.reel.node.stop()
      this.reel.node.disconnect()
      this.reel.gain.disconnect()
      this.reel=undefined
    }
    if(!this.playing)return
    const route=this.source('tape')
    if(!route)return
    this.reel=route
    const {node,gain}=route
    const duration=node.buffer!.duration
    const offset=this.offset%duration
    node.loop=true
    if(this.stuck){
      node.loopStart=Math.min(offset,Math.max(0,duration-.145))
      node.loopEnd=Math.min(duration,node.loopStart+.145)
      node.playbackRate.value=this.speed*.63
    }
    gain.gain.value=this.stuck? .6 : .23
    node.start(0,this.stuck?node.loopStart:offset)
  }
  clear(){
    for(const n of this.active)n.stop()
    this.active.clear()
    this.tape(false,false,0)
  }
  dispose(){this.clear();void this.ctx?.close()}
}

function synth(ctx:AudioContext,name:Sound){
  const rate=ctx.sampleRate,buf=ctx.createBuffer(1,Math.ceil(durations[name]*rate),rate)
  const out=buf.getChannelData(0)
  let seed=735,low=0
  const random=()=>{seed=seed*16807%2147483647;return seed/1073741824-1}
  const tau=2*Math.PI
  for(let i=0;i<out.length;i++){
    const t=i/rate, noise=random()
    low+=.16*(noise-low)
    const pulse=(start:number,freq:number,decay:number,air=0,bend=0)=>{
      const a=t-start
      if(a<0)return 0
      return (Math.sin(tau*a*(freq+bend*a))+noise*air)*Math.exp(-a*decay)*Math.min(1,a*1800)
    }
    let v=0
    switch(name){
      case 'key':v=.34*pulse(0,228,57,1)+.17*pulse(.023,710,101,1.3);break
      case 'double':
      case 'click':v=.28*pulse(0,1420,127,1)+.18*pulse(.029,690,99,1)
        if(name==='double')v+=.28*pulse(.127,1470,127,1)+.18*pulse(.156,660,99,1)
        break
      case 'knock':for(const start of [0,.228,.54])v+=.64*pulse(start,112,19,.032,-75)+.26*pulse(start,308,34,.35);break
      case 'qq':for(const start of [0,.174])v+=.48*pulse(start,996,13,.006,510)+.1*pulse(start,2020,18);break
      case 'error':v=.42*pulse(0,477,6,.01,-17)+.17*pulse(.004,719,8)+.21*pulse(.01,959,8)+.23*pulse(.084,355,6);break
      case 'noise':v=(noise-low)*.24*(.65+.35*Math.sin(58*t))*Math.exp(-t*3);break
      // Cassette mechanism and radio hiss, ready to be replaced by a recording.
      case 'tape':v=low*.19+.048*Math.sin(tau*98*t+1.7*Math.sin(tau*t))+
        .023*Math.sin(tau*196*t+.2*Math.cos(11*t))+.19*pulse(t-t%.47,395,57,.94);break
    }
    out[i]=Math.max(-1,Math.min(1,v))
  }
  return buf
}
