import type { Speed } from './types'

export class Cut extends Error {}
interface Job {
  start: number; end: number; sample: (p:number)=>void
  resolve: ()=>void; reject:(e:unknown)=>void
}
// One virtual clock for the queue, camera and effects. Deadlines are cumulative,
// so short keystrokes don't each add another frame of error at 4x.
export class Clock {
  now = 0
  cursor = 0
  speed: Speed = 1
  running = false
  skip = false
  dropFrames = false
  manual = false
  private accumulated = 0
  generation = 0
  private last = 0
  private job?: Job
  onFrame: (time:number)=>void = ()=>{}
  private frameId = 0
  attach() {
    this.last = performance.now()
    if (!this.manual) this.frameId = requestAnimationFrame(this.frame)
  }
  detach() { cancelAnimationFrame(this.frameId); this.clear() }
  step(deltaMs:number, forceFlush=false) {
    if (!this.running || this.skip) return
    this.accumulated += Math.max(0, deltaMs) * this.speed
    if (forceFlush || !this.dropFrames || this.accumulated >= 128) {
      this.now += this.accumulated
      this.accumulated = 0
      this.tick()
      this.onFrame(this.now)
    }
  }
  private frame = (stamp:number) => {
    const delta = Math.max(0, stamp-this.last)
    this.last = stamp
    if (!this.manual && this.running && !this.skip) {
      this.accumulated += Math.min(delta,200)*this.speed
      if (!this.dropFrames || this.accumulated>=128) {
        this.now += this.accumulated
        this.accumulated=0
        this.tick()
        this.onFrame(this.now)
      }
    }
    if (!this.manual) this.frameId = requestAnimationFrame(this.frame)
  }
  play(value:boolean) { this.last = performance.now(); this.running=value }
  clear() {
    ++this.generation
    this.job?.reject(new Cut())
    this.job=undefined
    this.now = this.cursor = this.accumulated = 0
  }
  private tick() {
    const j = this.job
    if (!j) return
    try {
      const done = this.now>=j.end
      j.sample(done?1:Math.max(0,(this.now-j.start)/(j.end-j.start)))
      if (done) { this.job=undefined; j.resolve() }
    } catch(e) { this.job=undefined; j.reject(e) }
  }
  tween(ms:number, sample:(p:number)=>void): Promise<void> {
    if (this.job) throw Error('同一时间轴有未等待的动作')
    const start=this.cursor
    this.cursor+=Math.max(0,ms)
    if (this.skip) this.now=this.cursor
    if (this.now>=this.cursor) { sample(1); return Promise.resolve() }
    return new Promise((resolve,reject)=>{
      this.job={start,end:this.cursor,sample,resolve,reject}
      this.tick()
    })
  }
  wait(ms:number) { return this.tween(ms,()=>{}) }
}
