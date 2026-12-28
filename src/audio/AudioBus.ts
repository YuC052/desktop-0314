import type { Sound, Speed } from '../engine/types'

const durations: Record<Sound, number> = {
  key: 0.11,
  click: 0.085,
  double: 0.23,
  knock: 0.88,
  qq: 0.48,
  error: 0.72,
  noise: 0.62,
  tape: 8,
  alarm: 0.92,
  bsod: 0.95,
  heartbeat: 0.78
}

type Route = { node: AudioBufferSourceNode; gain: GainNode }

function decodeBase64(dataUri: string): ArrayBuffer {
  const comma = dataUri.indexOf(',')
  const b64 = comma >= 0 ? dataUri.slice(comma + 1) : dataUri
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return bytes.buffer
}

export class AudioBus {
  private ctx?: AudioContext
  private master?: GainNode
  private buffers = new Map<Sound, AudioBuffer>()
  private active = new Set<AudioBufferSourceNode>()
  private reel?: Route
  private speed: Speed = 1
  private muted = false
  private running = false
  private playing = false
  private stuck = false
  private offset = 0

  unlock() {
    if (!this.ctx && window.AudioContext) {
      const ctx = (this.ctx = new AudioContext())
      this.master = ctx.createGain()
      this.master.gain.value = this.muted ? 0 : 0.64
      this.master.connect(ctx.destination)
      for (const name of Object.keys(durations) as Sound[]) {
        this.buffers.set(name, synth(ctx, name))
      }
      void this.overrides(ctx)
    }
    if (this.running) {
      void this.ctx?.resume()
      if (!this.reel) this.syncReel()
    }
  }

  private async overrides(ctx: AudioContext) {
    const embedded = window.__EMBEDDED_SFX__
    if (embedded && typeof embedded === 'object') {
      await Promise.all(
        ([...this.buffers.keys()] as Sound[]).map(async key => {
          const uri = embedded[key]
          if (!uri) return
          try {
            const decoded = await ctx.decodeAudioData(decodeBase64(uri))
            this.buffers.set(key, decoded)
            if (key === 'tape') this.syncReel()
          } catch {
            /* Keep synthesized fallback on decoding failure. */
          }
        })
      )
      return
    }
    if (location.protocol === 'file:') return
    try {
      const list: string[] = await (await fetch('./sfx/index.json')).json()
      await Promise.all(
        [...this.buffers.keys()].map(async key => {
          const file = list.find(n => n.split('.')[0].toLowerCase() === key)
          if (!file) return
          try {
            const res = await fetch('./sfx/' + encodeURIComponent(file))
            if (!res.ok) return
            this.buffers.set(key, await ctx.decodeAudioData(await res.arrayBuffer()))
            if (key === 'tape') this.syncReel()
          } catch {
            /* Keep the synthesized sound on decoding failure. */
          }
        })
      )
    } catch {
      /* No external sound bank. */
    }
  }

  private source(name: Sound, rate = this.speed): Route | undefined {
    const ctx = this.ctx
    const buffer = this.buffers.get(name)
    if (!ctx || !buffer || !this.master) return
    const node = ctx.createBufferSource()
    const gain = ctx.createGain()
    node.buffer = buffer
    node.playbackRate.value = rate
    node.connect(gain).connect(this.master)
    return { node, gain }
  }

  play(name: Sound, interactive = false) {
    if (!this.running && !interactive) return
    if (interactive) {
      this.unlock()
      void this.ctx?.resume()
    }
    const route = this.source(name, interactive ? 1 : this.speed)
    if (!route) return
    const { node, gain } = route
    gain.gain.value =
      name === 'key' ? 0.56
      : name === 'error' ? 0.58
      : name === 'knock' || name === 'heartbeat' ? 0.88
      : name === 'alarm' ? 0.62
      : name === 'bsod' ? 0.76
      : 0.78
    this.active.add(node)
    node.onended = () => {
      this.active.delete(node)
      node.disconnect()
      gain.disconnect()
    }
    node.start()
  }

  mute(value: boolean) {
    this.muted = value
    if (this.master) this.master.gain.value = value ? 0 : 0.64
  }

  transport(running: boolean, speed: Speed) {
    this.running = running
    this.speed = speed
    if (running) {
      void this.ctx?.resume()
      this.syncReel()
    } else {
      this.syncReel()
      if (this.ctx) void this.ctx.suspend()
    }
    for (const n of this.active) n.playbackRate.value = speed
    if (this.reel) this.reel.node.playbackRate.value = speed * (this.stuck ? 0.63 : 1)
  }

  tape(playing: boolean, stuck: boolean, offset: number) {
    this.offset = offset
    const shouldRun = playing && this.running
    if (this.playing === playing && this.stuck === stuck && !!this.reel === shouldRun) return
    this.playing = playing
    this.stuck = stuck
    this.syncReel()
  }

  private syncReel() {
    if (this.reel) {
      this.reel.node.stop()
      this.reel.node.disconnect()
      this.reel.gain.disconnect()
      this.reel = undefined
    }
    if (!this.playing || !this.running) return
    const route = this.source('tape')
    if (!route) return
    this.reel = route
    const { node, gain } = route
    const duration = node.buffer!.duration
    const offset = this.offset % duration
    node.loop = true
    if (this.stuck) {
      node.loopStart = Math.min(offset, Math.max(0, duration - 0.145))
      node.loopEnd = Math.min(duration, node.loopStart + 0.145)
      node.playbackRate.value = this.speed * 0.63
    }
    gain.gain.value = this.stuck ? 0.64 : 0.28
    node.start(0, this.stuck ? node.loopStart : offset)
  }

  clear() {
    for (const n of this.active) n.stop()
    this.active.clear()
    this.tape(false, false, 0)
  }

  dispose() {
    this.clear()
    void this.ctx?.close()
  }
}

// Late-night lo-fi chord notes (Hz): Am9 -> Fmaj7 -> Dm7 -> E7 (8s loop, 2s per bar)
const TAPE_BARS: readonly (readonly number[])[] = [
  [220.0, 261.63, 329.63, 392.0, 493.88],
  [174.61, 220.0, 261.63, 329.63, 392.0],
  [146.83, 220.0, 261.63, 349.23, 392.0],
  [164.81, 207.65, 246.94, 329.63, 392.0]
]

function synth(ctx: AudioContext, name: Sound) {
  const rate = ctx.sampleRate
  const buf = ctx.createBuffer(1, Math.ceil(durations[name] * rate), rate)
  const out = buf.getChannelData(0)
  let seed = 735
  let low = 0
  let mid = 0
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 1073741824 - 1
  }
  const tau = 2 * Math.PI
  for (let i = 0; i < out.length; i++) {
    const t = i / rate
    const noise = random()
    low += 0.14 * (noise - low)
    mid += 0.35 * (noise - mid)
    const pulse = (start: number, freq: number, decay: number, air = 0, bend = 0) => {
      const a = t - start
      if (a < 0) return 0
      return (Math.sin(tau * a * (freq + bend * a)) + noise * air) * Math.exp(-a * decay) * Math.min(1, a * 1800)
    }
    let v = 0
    switch (name) {
      case 'key':
        // Classic 2006 membrane keyboard thock + plastic cap click
        v = 0.36 * pulse(0, 210, 62, 0.85, -35) + 0.18 * pulse(0.018, 760, 112, 1.15)
        break
      case 'double':
      case 'click':
        v = 0.29 * pulse(0, 1480, 132, 0.9) + 0.18 * pulse(0.026, 680, 102, 0.85)
        if (name === 'double') {
          v += 0.29 * pulse(0.122, 1520, 132, 0.9) + 0.18 * pulse(0.148, 660, 102, 0.85)
        }
        break
      case 'knock':
        // Three hollow wooden knocks at the back door
        for (const [start, amp, pitch] of [
          [0, 0.72, 108],
          [0.215, 0.85, 114],
          [0.485, 0.95, 102]
        ] as const) {
          v +=
            amp * 0.62 * pulse(start, pitch, 18, 0.04, -62) +
            amp * 0.28 * pulse(start, pitch * 2.75, 34, 0.32) +
            amp * 0.12 * pulse(start + 0.008, pitch * 4.1, 48, 0.18)
        }
        break
      case 'qq':
        // Iconic QQ 2006 bright "di-di" double chime
        for (const start of [0, 0.165]) {
          v +=
            0.46 * pulse(start, 1046, 15, 0.004, 480) +
            0.16 * pulse(start, 2093, 21, 0.002, 320) +
            0.06 * pulse(start + 0.012, 3136, 28)
        }
        break
      case 'error':
        // Windows XP Critical Stop low-mid dissonant chord
        v =
          0.42 * pulse(0, 466, 6.2, 0.012, -16) +
          0.22 * pulse(0.003, 698, 7.6) +
          0.2 * pulse(0.008, 932, 8.2) +
          0.26 * pulse(0.082, 349, 5.8, 0.01) +
          0.14 * pulse(0.086, 523, 7.2)
        break
      case 'noise':
        // CRT electrical crackle + mains hum burst
        v =
          (mid - low) * 0.38 * (0.65 + 0.35 * Math.sin(62 * t)) * Math.exp(-t * 2.6) +
          0.11 * Math.sin(tau * 100 * t) * Math.exp(-t * 3.8)
        break
      case 'alarm':
        // Classic 2006 antivirus shrill dual-tone siren alert
        for (const start of [0, 0.24, 0.48]) {
          const a = t - start
          if (a >= 0 && a < 0.2) {
            const hi = a < 0.1 ? 1240 : 880
            const env = Math.min(1, a * 260) * Math.exp(-a * 6.5)
            v += (0.42 * Math.sin(tau * hi * a) + 0.16 * Math.sin(tau * hi * 3 * a)) * env
          }
        }
        break
      case 'bsod':
        // CRT relay power-off snap + descending coil whine + deep sub thump
        v =
          0.55 * pulse(0, 82, 9.5, 0.12, -38) +
          0.26 * pulse(0.01, 1650, 26, 0.45, -1200) +
          (mid - low) * 0.32 * Math.exp(-t * 6.5)
        break
      case 'heartbeat':
        // Double low-end lub-dub horror pulse
        v =
          0.78 * pulse(0, 62, 11.5, 0.02, -24) +
          0.58 * pulse(0.24, 54, 10.5, 0.02, -18)
        break
      case 'tape': {
        // Warm melancholic midnight cassette radio loop (8s); turns eerie when snagged at 0.63x
        const bar = Math.floor(t / 2) % TAPE_BARS.length
        const bt = t % 2
        const notes = TAPE_BARS[bar]
        const flutter = 1 + 0.0028 * Math.sin(tau * 0.85 * t) + 0.0012 * Math.sin(tau * 5.2 * t)
        let music = 0
        // Soft warm pad root + fifth
        music += 0.11 * Math.sin(tau * notes[0] * flutter * t) * (0.65 + 0.35 * Math.sin(tau * 0.25 * t))
        music += 0.055 * Math.sin(tau * notes[2] * flutter * t)
        // Gentle lo-fi arpeggiated electric piano plucks (4 notes per 2s bar)
        for (let k = 0; k < 4; k++) {
          const noteStart = k * 0.5
          const a = bt - noteStart
          if (a >= 0) {
            const f = notes[k + 1] * flutter
            const env = Math.exp(-a * 2.35) * Math.min(1, a * 90)
            music += 0.095 * (Math.sin(tau * f * a) + 0.25 * Math.sin(tau * f * 2 * a) * Math.exp(-a * 5)) * env
          }
        }
        // Subtle cassette hiss + 50Hz power hum + soft tape capstan texture
        const hiss = low * 0.14 + (mid - low) * 0.045
        const hum = 0.025 * Math.sin(tau * 50 * t)
        v = music + hiss + hum
        break
      }
    }
    out[i] = Math.max(-1, Math.min(1, v))
  }
  return buf
}
