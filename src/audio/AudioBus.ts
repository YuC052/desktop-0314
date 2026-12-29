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
  heartbeat: 0.78,
  lan: 0.44,
  radio: 0.76,
  dialup: 0.86,
  beeper: 0.78,
  printer: 0.66,
  train: 1.05,
  cart: 1.15,
  ring3: 1.55,
  disconnect: 0.42,
  lock: 0.38,
  dialup163: 2.35,
  voiceGirl: 3.6,
  throatEn: 3.1,
  hangup: 0.34,
  ringback8s: 7.85,
  throatSingle: 0.82,
  fan: 3.8,
  operator1999: 5.2,
  voiceGirlFull: 8.8,
  busyTone: 2.55,
  voiceGirlCut: 4.75,
  relay: 0.42,
  voiceShortTail: 0.86,
  faxFeed: 1.48,
  termBeep: 0.38,
  glassTap3: 1.42,
  chairScrape: 0.58,
  girlGlassAsk: 2.38,
  shenyanAnswerRoom: 1.96,
  shenyanAnswerPhone: 1.96,
  hostReboot: 1.25,
  dutyRing1: 0.96
}

type Route = { node: AudioBufferSourceNode; gain: GainNode }
export interface AudioOneShot { timeMs: number; name: Sound }
export interface TapeSegment { startMs: number; endMs: number; stuck: boolean; offsetSec: number }
export interface RenderedWav { base64: string; durationSec: number; oneshots: number; tapeSegments: number }

function soundGain(name: Sound): number {
  return name === 'key' ? 0.56
    : name === 'error' ? 0.58
    : name === 'knock' || name === 'heartbeat' ? 0.88
    : name === 'alarm' ? 0.62
    : name === 'bsod' ? 0.76
    : name === 'lan' ? 0.68
    : name === 'radio' ? 0.64
    : name === 'dialup' ? 0.52
    : name === 'beeper' ? 0.66
    : name === 'printer' ? 0.62
    : name === 'train' ? 0.72
    : name === 'cart' ? 0.68
    : name === 'ring3' ? 0.56
    : name === 'disconnect' ? 0.66
    : name === 'lock' ? 0.78
    : name === 'dialup163' ? 0.56
    : name === 'voiceGirl' ? 0.62
    : name === 'throatEn' ? 0.78
    : name === 'hangup' ? 0.74
    : name === 'ringback8s' ? 0.58
    : name === 'throatSingle' ? 0.82
    : name === 'fan' ? 0.48
    : name === 'operator1999' ? 0.68
    : name === 'voiceGirlFull' ? 0.72
    : name === 'busyTone' ? 0.56
    : name === 'voiceGirlCut' ? 0.72
    : name === 'relay' ? 0.86
    : name === 'voiceShortTail' ? 0.56
    : name === 'faxFeed' ? 0.54
    : name === 'termBeep' ? 0.64
    : name === 'glassTap3' ? 0.78
    : name === 'chairScrape' ? 0.62
    : name === 'girlGlassAsk' ? 0.72
    : name === 'shenyanAnswerRoom' ? 0.82
    : name === 'shenyanAnswerPhone' ? 0.78
    : name === 'hostReboot' ? 0.68
    : name === 'dutyRing1' ? 0.74
    : 0.78
}

function encodeWav16(buffer: AudioBuffer): Uint8Array {
  const channels = buffer.numberOfChannels
  const rate = buffer.sampleRate
  const length = buffer.length
  const dataBytes = length * channels * 2
  const out = new Uint8Array(44 + dataBytes)
  const view = new DataView(out.buffer)
  const writeStr = (off: number, s: string) => {
    for (let i = 0; i < s.length; i++) out[off + i] = s.charCodeAt(i)
  }
  writeStr(0, 'RIFF')
  view.setUint32(4, 36 + dataBytes, true)
  writeStr(8, 'WAVE')
  writeStr(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, channels, true)
  view.setUint32(24, rate, true)
  view.setUint32(28, rate * channels * 2, true)
  view.setUint16(32, channels * 2, true)
  view.setUint16(34, 16, true)
  writeStr(36, 'data')
  view.setUint32(40, dataBytes, true)
  const planes = Array.from({ length: channels }, (_, c) => buffer.getChannelData(c))
  let pos = 44
  for (let i = 0; i < length; i++) {
    for (let c = 0; c < channels; c++) {
      const s = Math.max(-1, Math.min(1, planes[c][i]))
      view.setInt16(pos, s < 0 ? s * 0x8000 : s * 0x7fff, true)
      pos += 2
    }
  }
  return out
}

function bytesToBase64(bytes: Uint8Array): string {
  const chunk = 0x8000
  const parts: string[] = []
  for (let i = 0; i < bytes.length; i += chunk) {
    parts.push(String.fromCharCode(...bytes.subarray(i, i + chunk)))
  }
  return btoa(parts.join(''))
}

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
  private capture = false
  private recordedShots: AudioOneShot[] = []
  private recordedTape: TapeSegment[] = []
  private openTape?: TapeSegment

  setCapture(enabled: boolean) {
    this.capture = enabled
    if (enabled) this.resetRecording()
  }

  resetRecording() {
    this.recordedShots = []
    this.recordedTape = []
    this.openTape = undefined
  }

  getRecording() {
    return {
      oneshots: [...this.recordedShots],
      tapeSegments: [...this.recordedTape, ...(this.openTape ? [{ ...this.openTape }] : [])]
    }
  }

  unlock() {
    if (this.capture) return
    if (!this.ctx && window.AudioContext) {
      const ctx = (this.ctx = new AudioContext())
      this.master = ctx.createGain()
      this.master.gain.value = this.muted ? 0 : 0.64
      this.master.connect(ctx.destination)
      for (const name of Object.keys(durations) as Sound[]) {
        this.buffers.set(name, synth(ctx, name))
      }
      void this.overrides(ctx, this.buffers, true)
    }
    if (this.running) {
      void this.ctx?.resume()
      if (!this.reel) this.syncReel()
    }
  }

  private async overrides(ctx: BaseAudioContext, target: Map<Sound, AudioBuffer>, syncLive: boolean) {
    const embedded = window.__EMBEDDED_SFX__
    if (embedded && typeof embedded === 'object') {
      const overridden = new Set<Sound>()
      await Promise.all(
        ([...target.keys()] as Sound[]).map(async key => {
          const uri = embedded[key]
          if (!uri) return
          try {
            const decoded = await ctx.decodeAudioData(decodeBase64(uri))
            target.set(key, decoded)
            overridden.add(key)
            if (syncLive && key === 'tape') this.syncReel()
          } catch {
            /* Keep synthesized fallback on decoding failure. */
          }
        })
      )
      if (overridden.has('shenyanAnswerRoom') && !overridden.has('shenyanAnswerPhone')) {
        const roomBuf = target.get('shenyanAnswerRoom')
        if (roomBuf) target.set('shenyanAnswerPhone', deriveTelephoneBuffer(ctx, roomBuf))
      }
      return
    }
    if (location.protocol === 'file:') return
    try {
      const list: string[] = await (await fetch('./sfx/index.json')).json()
      const overridden = new Set<Sound>()
      await Promise.all(
        [...target.keys()].map(async key => {
          const file = list.find(n => n.split('.')[0].toLowerCase() === key.toLowerCase())
          if (!file) return
          try {
            const res = await fetch('./sfx/' + encodeURIComponent(file))
            if (!res.ok) return
            target.set(key, await ctx.decodeAudioData(await res.arrayBuffer()))
            overridden.add(key)
            if (syncLive && key === 'tape') this.syncReel()
          } catch {
            /* Keep the synthesized sound on decoding failure. */
          }
        })
      )
      if (overridden.has('shenyanAnswerRoom') && !overridden.has('shenyanAnswerPhone')) {
        const roomBuf = target.get('shenyanAnswerRoom')
        if (roomBuf) target.set('shenyanAnswerPhone', deriveTelephoneBuffer(ctx, roomBuf))
      }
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

  play(name: Sound, interactive = false, timeMs = 0) {
    if (this.capture) {
      if (!interactive && this.running) this.recordedShots.push({ timeMs: Math.max(0, timeMs), name })
      return
    }
    if (!this.running && !interactive) return
    if (interactive) {
      this.unlock()
      void this.ctx?.resume()
    }
    const route = this.source(name, interactive ? 1 : this.speed)
    if (!route) return
    const { node, gain } = route
    gain.gain.value = soundGain(name)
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
    if (this.capture) return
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

  tape(playing: boolean, stuck: boolean, offset: number, wallTimeMs = 0) {
    this.offset = offset
    if (this.capture) {
      const shouldRun = playing && this.running
      const cur = this.openTape
      if (!shouldRun) {
        if (cur) {
          cur.endMs = Math.max(cur.startMs, wallTimeMs)
          if (cur.endMs > cur.startMs) this.recordedTape.push(cur)
          this.openTape = undefined
        }
      } else if (!cur || cur.stuck !== stuck) {
        if (cur) {
          cur.endMs = Math.max(cur.startMs, wallTimeMs)
          if (cur.endMs > cur.startMs) this.recordedTape.push(cur)
        }
        this.openTape = { startMs: Math.max(0, wallTimeMs), endMs: Math.max(0, wallTimeMs), stuck, offsetSec: offset }
      } else {
        cur.endMs = Math.max(cur.startMs, wallTimeMs)
      }
      this.playing = playing
      this.stuck = stuck
      return
    }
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

  clear(wallTimeMs = 0) {
    for (const n of this.active) n.stop()
    this.active.clear()
    this.tape(false, false, 0, wallTimeMs)
  }

  async renderWavBase64(durationMs: number, sampleRate = 44100): Promise<RenderedWav> {
    if (this.openTape) {
      const closed = { ...this.openTape, endMs: Math.max(this.openTape.startMs, durationMs) }
      if (closed.endMs > closed.startMs) this.recordedTape.push(closed)
      this.openTape = undefined
    }
    const durationSec = Math.max(0.1, durationMs / 1000)
    const frameCount = Math.ceil(durationSec * sampleRate)
    const offline = new OfflineAudioContext(2, frameCount, sampleRate)
    const master = offline.createGain()
    master.gain.value = 0.64
    const limiter = offline.createDynamicsCompressor()
    limiter.threshold.value = -2
    limiter.knee.value = 6
    limiter.ratio.value = 12
    limiter.attack.value = 0.002
    limiter.release.value = 0.08
    master.connect(limiter).connect(offline.destination)

    const bank = new Map<Sound, AudioBuffer>()
    for (const name of Object.keys(durations) as Sound[]) {
      bank.set(name, synth(offline, name))
    }
    await this.overrides(offline, bank, false)

    for (const shot of this.recordedShots) {
      const startSec = shot.timeMs / 1000
      if (startSec < 0 || startSec >= durationSec) continue
      const buf = bank.get(shot.name)
      if (!buf) continue
      const node = offline.createBufferSource()
      const gain = offline.createGain()
      node.buffer = buf
      gain.gain.value = soundGain(shot.name)
      node.connect(gain).connect(master)
      node.start(startSec)
    }

    const tapeBuf = bank.get('tape')
    if (tapeBuf) {
      const bufDur = tapeBuf.duration
      for (const seg of this.recordedTape) {
        const startSec = Math.max(0, seg.startMs / 1000)
        const endSec = Math.min(durationSec, seg.endMs / 1000)
        const durSec = endSec - startSec
        if (durSec < 0.005) continue
        const node = offline.createBufferSource()
        const gain = offline.createGain()
        node.buffer = tapeBuf
        node.loop = true
        const offset = ((seg.offsetSec % bufDur) + bufDur) % bufDur
        if (seg.stuck) {
          node.loopStart = Math.min(offset, Math.max(0, bufDur - 0.145))
          node.loopEnd = Math.min(bufDur, node.loopStart + 0.145)
          node.playbackRate.value = 0.63
        }
        const level = seg.stuck ? 0.64 : 0.28
        const fade = Math.min(0.012, durSec * 0.25)
        gain.gain.setValueAtTime(0, startSec)
        gain.gain.linearRampToValueAtTime(level, startSec + fade)
        gain.gain.setValueAtTime(level, Math.max(startSec + fade, endSec - fade))
        gain.gain.linearRampToValueAtTime(0, endSec)
        node.connect(gain).connect(master)
        node.start(startSec, seg.stuck ? node.loopStart : offset, durSec)
      }
    }

    const rendered = await offline.startRendering()
    return {
      base64: bytesToBase64(encodeWav16(rendered)),
      durationSec,
      oneshots: this.recordedShots.length,
      tapeSegments: this.recordedTape.length
    }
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

export function synthSoundSamples(name: Sound, rate = 22050): Float32Array {
  const out = new Float32Array(Math.ceil(durations[name] * rate))
  fillSoundSamples(out, rate, name)
  return out
}

function applyTelephoneBandpass(input: Float32Array, rate: number): Float32Array {
  const n = input.length
  const dt = 1 / rate
  const rcHp = 1 / (2 * Math.PI * 360)
  const aHp = rcHp / (rcHp + dt)
  const rcLp = 1 / (2 * Math.PI * 2850)
  const aLp = dt / (rcLp + dt)
  const out = new Float32Array(n)
  let x1 = 0, hp1 = 0, hp1Prev = 0, hp2 = 0, lp1 = 0, lp2 = 0
  let seed = 19990314
  let lineLow = 0
  for (let i = 0; i < n; i++) {
    const x = input[i]
    // 2-pole HPF (~360Hz) strips warm room bass
    const nextHp1 = aHp * (hp1 + x - x1)
    const nextHp2 = aHp * (hp2 + nextHp1 - hp1Prev)
    x1 = x
    hp1Prev = hp1
    hp1 = nextHp1
    hp2 = nextHp2
    // 2-pole LPF (~2850Hz) rolls off open room air
    lp1 += aLp * (hp2 - lp1)
    lp2 += aLp * (lp1 - lp2)
    // Subtle analog handset carbon-mic saturation + faint PSTN hiss/50Hz hum
    seed = (seed * 16807) % 2147483647
    const r = seed / 1073741824 - 1
    lineLow += 0.22 * (r - lineLow)
    const t = i / rate
    const envFade = Math.min(1, t * 40) * Math.min(1, Math.max(0, (n / rate - t) * 20))
    const hiss = ((r - lineLow) * 0.022 + 0.008 * Math.sin(2 * Math.PI * 50 * t)) * envFade
    out[i] = Math.max(-1, Math.min(1, Math.tanh(lp2 * 2.35) * 0.88 + hiss))
  }
  return out
}

function deriveTelephoneBuffer(ctx: BaseAudioContext, source: AudioBuffer): AudioBuffer {
  const rate = source.sampleRate
  const filtered = applyTelephoneBandpass(source.getChannelData(0), rate)
  const buf = ctx.createBuffer(1, filtered.length, rate)
  buf.getChannelData(0).set(filtered)
  return buf
}

/**
 * Shared deterministic source recording for Shen Yan's quiet answer ("接到了。"):
 * 0.06–0.38s soft pre-speech breath + 3 gentle low male syllables (0.46s, 0.86s, 1.28s).
 * Reused sample-for-sample between Act 4 (room voice) and Act 5 (telephone narrowband playback).
 */
function buildShenyanAnswerCore(length: number, rate: number): Float32Array {
  const out = new Float32Array(length)
  const tau = 2 * Math.PI
  let seed = 31417
  let low = 0
  let mid = 0
  const syllables: readonly (readonly [number, number, number, number])[] = [
    // [startSec, durSec, f0StartHz, f0EndHz] for "接 — 到 — 了"
    [0.46, 0.32, 128, 124],
    [0.86, 0.34, 122, 112],
    [1.28, 0.38, 114, 102]
  ]
  for (let i = 0; i < length; i++) {
    const t = i / rate
    seed = (seed * 16807) % 2147483647
    const noise = seed / 1073741824 - 1
    low += 0.14 * (noise - low)
    mid += 0.38 * (noise - mid)
    let v = 0
    // Very light breath immediately before speaking (0.06s - 0.38s)
    if (t >= 0.06 && t < 0.38) {
      const a = t - 0.06
      const dur = 0.32
      const env = Math.sin((Math.PI * a) / dur) ** 0.85
      const air = (noise - mid) * 0.24 + (mid - low) * 0.34
      const formant = 0.09 * Math.sin(tau * (980 + 340 * a) * a) + 0.06 * Math.sin(tau * (1740 + 220 * a) * a)
      v += (air + formant) * env * 0.72
    }
    // Three quiet, calm, weary low male syllables ("接到了。")
    for (const [start, dur, f0a, f0b] of syllables) {
      const a = t - start
      if (a >= 0 && a < dur) {
        const u = a / dur
        const env = Math.sin(Math.PI * u) ** 0.72
        const f0 = f0a + (f0b - f0a) * u + 1.1 * Math.sin(tau * 4.8 * a)
        // Rich glottal harmonic stack (1st..6th harmonics) so both room bass and phone midrange sound distinct & natural
        const voice =
          0.34 * Math.sin(tau * f0 * a) +
          0.22 * Math.sin(tau * f0 * 2 * a) +
          0.16 * Math.sin(tau * f0 * 3 * a) +
          0.11 * Math.sin(tau * f0 * 4 * a) +
          0.07 * Math.sin(tau * f0 * 5 * a) +
          0.05 * Math.sin(tau * f0 * 6 * a) +
          0.06 * Math.sin(tau * 760 * a) * Math.exp(-a * 6) +
          (mid - low) * 0.08
        v += voice * env
      }
    }
    const fade = Math.min(1, t * 25) * Math.min(1, Math.max(0, (length / rate - t) * 10))
    out[i] = v * fade
  }
  return out
}

function synth(ctx: BaseAudioContext, name: Sound) {
  const rate = ctx.sampleRate
  const buf = ctx.createBuffer(1, Math.ceil(durations[name] * rate), rate)
  fillSoundSamples(buf.getChannelData(0), rate, name)
  return buf
}

function fillSoundSamples(out: Float32Array, rate: number, name: Sound) {
  if (name === 'shenyanAnswerRoom' || name === 'shenyanAnswerPhone') {
    const core = buildShenyanAnswerCore(out.length, rate)
    if (name === 'shenyanAnswerPhone') {
      out.set(applyTelephoneBandpass(core, rate))
      return
    }
    // Natural close server-room reflection (warm full bandwidth, subtle early reflection at ~19ms)
    const tap1 = Math.max(1, Math.round(0.019 * rate))
    const tap2 = Math.max(1, Math.round(0.043 * rate))
    let seed = 9917
    let roomLow = 0
    for (let i = 0; i < out.length; i++) {
      seed = (seed * 16807) % 2147483647
      const r = seed / 1073741824 - 1
      roomLow += 0.08 * (r - roomLow)
      const dry = core[i]
      const refl = (i >= tap1 ? core[i - tap1] * 0.16 : 0) + (i >= tap2 ? core[i - tap2] * 0.08 : 0)
      const fade = Math.min(1, (i / rate) * 18) * Math.min(1, Math.max(0, ((out.length - i) / rate) * 12))
      out[i] = Math.max(-1, Math.min(1, (dry + refl + roomLow * 0.045) * fade))
    }
    return
  }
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
      case 'lan':
        // Crisp 2004 IPMSG / school LAN broadcast dual-bell ping
        v =
          0.44 * pulse(0, 1318.5, 16, 0.01) +
          0.18 * pulse(0, 2637, 24) +
          0.46 * pulse(0.115, 1760, 14, 0.01) +
          0.16 * pulse(0.115, 3520, 22)
        break
      case 'radio': {
        // Midnight FM tuning static sweep + eerie 93.14MHz heterodyne whistle
        const sweep = 780 + 540 * Math.sin(tau * 1.45 * t)
        const env = Math.min(1, t * 18) * Math.exp(-t * 2.15)
        v =
          ((mid - low) * 0.44 + noise * 0.14) * env +
          0.22 * Math.sin(tau * sweep * t) * Math.exp(-t * 3.1) +
          0.08 * Math.sin(tau * 931.4 * t) * env
        break
      }
      case 'dialup': {
        // Classic early-2000s 56k modem carrier handshake burst
        const env = Math.min(1, t * 30) * Math.exp(-Math.max(0, t - 0.65) * 10)
        if (t < 0.28) {
          v = (0.32 * Math.sin(tau * 1400 * t) + 0.26 * Math.sin(tau * 2100 * t)) * env
        } else if (t < 0.52) {
          const f = t < 0.4 ? 1850 : 1200
          v = (0.34 * Math.sin(tau * f * t) + 0.18 * Math.sin(tau * (f * 1.33) * t)) * env
        } else {
          v = ((mid - low) * 0.42 + 0.16 * Math.sin(tau * 2400 * t) * Math.sin(tau * 45 * t)) * env
        }
        break
      }
      case 'beeper': {
        // Hospital ECG monitor / night pager eerie double beep + chilling flatline tail
        const b1 = t >= 0 && t < 0.095 ? Math.sin(tau * 1760 * t) * Math.min(1, t * 240) * Math.exp(-t * 14) : 0
        const t2 = t - 0.16
        const b2 = t2 >= 0 && t2 < 0.095 ? Math.sin(tau * 1760 * t2) * Math.min(1, t2 * 240) * Math.exp(-t2 * 14) : 0
        const t3 = t - 0.34
        const flat = t3 >= 0 ? (Math.sin(tau * 1480 * t3) + 0.18 * Math.sin(tau * 2960 * t3)) * Math.min(1, t3 * 120) * Math.exp(-t3 * 2.8) : 0
        v = 0.42 * b1 + 0.42 * b2 + 0.38 * flat
        break
      }
      case 'printer': {
        // Retro hospital records dot-matrix printer / barcode retrieval mechanical clatter
        for (const start of [0, 0.065, 0.13, 0.21, 0.275, 0.36, 0.44]) {
          v += 0.28 * pulse(start, 920 + (start * 1800) % 420, 78, 1.05, -240)
        }
        v += 0.24 * pulse(0.5, 1980, 26, 0.06) + (mid - low) * 0.16 * Math.exp(-t * 4.5)
        break
      }
      case 'train': {
        // Two distant green-train rail clacks, followed by a crisp metal ticket-punch snap
        for (const [start, freq] of [[0.02, 132], [0.24, 126]] as const) {
          v += 0.58 * pulse(start, freq, 22, 0.35, -48) + 0.24 * pulse(start + 0.045, freq * 1.45, 28, 0.25)
        }
        // Third beat replaced by sharp metal ticket punch click
        v += 0.46 * pulse(0.62, 2380, 96, 0.8, -680) + 0.34 * pulse(0.635, 960, 62, 0.4)
        break
      }
      case 'cart': {
        // Broken railway platform luggage cart wheel squeak: three short + one long
        const bursts: readonly (readonly [number, number, number])[] = [
          [0.04, 0.12, 1680],
          [0.24, 0.12, 1740],
          [0.44, 0.12, 1660],
          [0.68, 0.36, 1590]
        ]
        for (const [start, dur, baseFreq] of bursts) {
          const a = t - start
          if (a >= 0 && a < dur) {
            const env = Math.sin((Math.PI * a) / dur)
            const wobble = baseFreq + 95 * Math.sin(tau * 18 * a)
            v += (0.28 * Math.sin(tau * wobble * a) + 0.14 * Math.sin(tau * wobble * 1.98 * a) + (mid - low) * 0.18) * env
          }
        }
        break
      }
      case 'ring3': {
        // Three distant payphone rings; the third cuts abruptly halfway
        for (const [start, dur] of [[0.03, 0.36], [0.56, 0.38], [1.14, 0.2]] as const) {
          const a = t - start
          if (a >= 0 && a < dur) {
            const env = Math.min(1, a * 90) * Math.min(1, (dur - a) * 70)
            const mod = 0.55 + 0.45 * Math.sin(tau * 22 * a)
            v += (0.32 * Math.sin(tau * 450 * a) + 0.18 * Math.sin(tau * 900 * a)) * mod * env
          }
        }
        break
      }
      case 'disconnect': {
        // Classic Windows XP hardware/USB unplug downward two-note chime
        v =
          0.38 * pulse(0, 880, 18, 0.01) +
          0.14 * pulse(0, 1760, 26) +
          0.42 * pulse(0.115, 587.3, 14, 0.01) +
          0.14 * pulse(0.115, 1174.6, 22)
        break
      }
      case 'lock': {
        // Heavy metal door-latch release + hollow wooden door-frame click
        v =
          0.52 * pulse(0.01, 1420, 72, 0.75, -420) +
          0.46 * pulse(0.045, 220, 24, 0.35, -75) +
          0.34 * pulse(0.15, 2180, 95, 0.65, -520)
        break
      }
      case 'dialup163': {
        // 163 dial-up modem carrier handshake with 2 short crisp DTMF keypad beeps embedded inside
        const env = Math.min(1, t * 25) * Math.min(1, Math.max(0, (2.35 - t) * 8))
        let dtmf = 0
        if (t >= 0.22 && t < 0.35) {
          dtmf = 0.36 * (Math.sin(tau * 697 * t) + Math.sin(tau * 1209 * t))
        } else if (t >= 0.48 && t < 0.61) {
          dtmf = 0.36 * (Math.sin(tau * 770 * t) + Math.sin(tau * 1477 * t))
        }
        let carrier = 0
        if (t >= 0.72 && t < 1.35) {
          const f = t < 1.05 ? 1400 : 2100
          carrier = 0.24 * Math.sin(tau * f * t) + 0.14 * Math.sin(tau * (f * 1.25) * t)
        } else if (t >= 1.35) {
          carrier = (mid - low) * 0.36 + 0.15 * Math.sin(tau * 1850 * t) * Math.sin(tau * 38 * t)
        } else {
          carrier = 0.08 * Math.sin(tau * 450 * t) + (mid - low) * 0.06
        }
        v = (dtmf + carrier) * env
        break
      }
      case 'voiceGirl': {
        // Telephone-band cassette-filtered gentle 4-syllable speech cadence ("妈，到站了") + line hiss
        const syllables: readonly (readonly [number, number, number])[] = [
          [0.32, 0.42, 278],
          [1.12, 0.36, 264],
          [1.62, 0.38, 252],
          [2.16, 0.48, 240]
        ]
        let voice = 0
        for (const [start, dur, f0] of syllables) {
          const a = t - start
          if (a >= 0 && a < dur) {
            const se = Math.sin((Math.PI * a) / dur) ** 0.75
            const vibrato = f0 * (1 + 0.012 * Math.sin(tau * 5.2 * a))
            voice += (
              0.28 * Math.sin(tau * vibrato * a) +
              0.16 * Math.sin(tau * vibrato * 2.0 * a) +
              0.09 * Math.sin(tau * vibrato * 3.0 * a) +
              (mid - low) * 0.08
            ) * se
          }
        }
        const hiss = (mid - low) * 0.09 + 0.025 * Math.sin(tau * 50 * t)
        v = voice + hiss
        break
      }
      case 'throatEn': {
        // Exact 00:04 cue: soft male throat-clear (0.02-0.34s) followed by calm low telephone response ("嗯，收到了")
        let s = 0
        // Two tight breathy vocal-fold bursts for soft throat-clear
        for (const [start, dur] of [[0.02, 0.12], [0.18, 0.15]] as const) {
          const a = t - start
          if (a >= 0 && a < dur) {
            const e = Math.sin((Math.PI * a) / dur)
            const rasp = (mid - low) * 0.48 + 0.24 * Math.sin(tau * 136 * a) + 0.16 * Math.sin(tau * 272 * a)
            s += rasp * e * 0.95
          }
        }
        // Low calm male response syllables ("嗯，收到了")
        for (const [start, dur, f0] of [
          [0.64, 0.36, 128],
          [1.22, 0.32, 134],
          [1.64, 0.32, 126],
          [2.04, 0.38, 118]
        ] as const) {
          const a = t - start
          if (a >= 0 && a < dur) {
            const e = Math.sin((Math.PI * a) / dur) ** 0.8
            s += (
              0.30 * Math.sin(tau * f0 * a) +
              0.17 * Math.sin(tau * f0 * 2.0 * a) +
              0.08 * Math.sin(tau * f0 * 3.0 * a) +
              (mid - low) * 0.06
            ) * e
          }
        }
        v = s + (mid - low) * 0.07
        break
      }
      case 'throatSingle': {
        // Exact single unified throat-clear motif heard once when all 3 node waveforms lock at 03:14
        let s = 0
        for (const [start, dur] of [[0.04, 0.12], [0.20, 0.16]] as const) {
          const a = t - start
          if (a >= 0 && a < dur) {
            const e = Math.sin((Math.PI * a) / dur)
            s += ((mid - low) * 0.52 + 0.26 * Math.sin(tau * 136 * a) + 0.16 * Math.sin(tau * 272 * a)) * e
          }
        }
        v = s + (mid - low) * 0.04 * Math.exp(-t * 3.5)
        break
      }
      case 'hangup': {
        // Analog handset switch-hook mechanical "咔哒" + line cut thump
        v =
          0.54 * pulse(0.01, 1860, 88, 0.9, -620) +
          0.42 * pulse(0.055, 420, 42, 0.55, -180) +
          0.26 * pulse(0.11, 120, 26, 0.2)
        break
      }
      case 'ringback8s': {
        // Authentic 8-second Chinese PSTN 450Hz ringback tone (steady across 00:04 splice, unanswered)
        let ring = 0
        for (const start of [0.1, 2.8, 5.5]) {
          const a = t - start
          if (a >= 0 && a < 1.0) {
            const env = Math.min(1, a * 80) * Math.min(1, (1.0 - a) * 80)
            ring += (0.34 * Math.sin(tau * 450 * a) + 0.05 * Math.sin(tau * 900 * a)) * env
          }
        }
        const line = (mid - low) * 0.045 + 0.018 * Math.sin(tau * 50 * t)
        v = ring + line
        break
      }
      case 'fan': {
        // Quiet old server-room cooling fan low-pass airflow + faint 50/100Hz power transformer hum
        const env = Math.min(1, t * 2.5) * Math.min(1, Math.max(0, (3.8 - t) * 2.0))
        v = (low * 0.42 + (mid - low) * 0.08 + 0.055 * Math.sin(tau * 50 * t) + 0.028 * Math.sin(tau * 100 * t)) * env
        break
      }
      case 'operator1999': {
        let voice = 0
        for (const [start, dur, f0] of [
          [0.35, 0.28, 248],
          [0.72, 0.30, 266],
          [1.10, 0.34, 254]
        ] as const) {
          const a = t - start
          if (a >= 0 && a < dur) {
            const e = Math.sin((Math.PI * a) / dur) ** 0.75
            voice += (0.28 * Math.sin(tau * f0 * a) + 0.14 * Math.sin(tau * f0 * 2 * a) + 0.07 * Math.sin(tau * f0 * 3 * a)) * e
          }
        }
        for (const [start, dur, f0] of [
          [2.15, 0.26, 294],
          [2.48, 0.36, 304],
          [3.12, 0.24, 288],
          [3.42, 0.26, 296],
          [3.74, 0.24, 282],
          [4.04, 0.26, 276],
          [4.36, 0.38, 264]
        ] as const) {
          const a = t - start
          if (a >= 0 && a < dur) {
            const e = Math.sin((Math.PI * a) / dur) ** 0.75
            const vib = f0 * (1 + 0.01 * Math.sin(tau * 5.4 * a))
            voice += (0.27 * Math.sin(tau * vib * a) + 0.15 * Math.sin(tau * vib * 2 * a) + 0.08 * Math.sin(tau * vib * 3 * a) + (mid - low) * 0.06) * e
          }
        }
        const line = (mid - low) * 0.075 + 0.02 * Math.sin(tau * 50 * t)
        v = voice + line
        break
      }
      case 'voiceGirlFull': {
        const rain = low * 0.115 + (mid - low) * 0.085 + 0.016 * Math.sin(tau * 50 * t)
        let cart = 0
        for (const [start, dur, baseFreq] of [
          [0.12, 0.12, 1680],
          [0.32, 0.12, 1740],
          [0.52, 0.12, 1660],
          [0.76, 0.36, 1590]
        ] as const) {
          const a = t - start
          if (a >= 0 && a < dur) {
            const env = Math.sin((Math.PI * a) / dur)
            const wobble = baseFreq + 90 * Math.sin(tau * 18 * a)
            cart += (0.15 * Math.sin(tau * wobble * a) + 0.07 * Math.sin(tau * wobble * 1.98 * a)) * env
          }
        }
        let voice = 0
        const syllables: readonly (readonly [number, number, number])[] = [
          [1.55, 0.40, 284], [2.18, 0.34, 270], [2.64, 0.38, 258], [3.14, 0.46, 246],
          [4.56, 0.20, 286], [4.80, 0.20, 278], [5.04, 0.22, 272], [5.30, 0.20, 266],
          [5.54, 0.20, 262], [5.78, 0.20, 270], [6.02, 0.20, 264], [6.26, 0.26, 250],
          [6.78, 0.20, 274], [7.02, 0.20, 268], [7.26, 0.20, 262], [7.50, 0.20, 258],
          [7.74, 0.20, 266], [7.98, 0.22, 256], [8.24, 0.26, 244]
        ]
        for (const [start, dur, f0] of syllables) {
          const a = t - start
          if (a >= 0 && a < dur) {
            const e = Math.sin((Math.PI * a) / dur) ** 0.75
            const vib = f0 * (1 + 0.011 * Math.sin(tau * 5.2 * a))
            voice += (0.28 * Math.sin(tau * vib * a) + 0.15 * Math.sin(tau * vib * 2 * a) + 0.08 * Math.sin(tau * vib * 3 * a) + (mid - low) * 0.06) * e
          }
        }
        let breath = 0
        if (t >= 3.82 && t < 4.34) {
          const a = t - 3.82
          const dur = 0.52
          const env = Math.sin((Math.PI * a) / dur) ** 0.8
          const hiAir = noise - mid
          const form = 0.14 * Math.sin(tau * (1620 + 680 * a) * a) + 0.08 * Math.sin(tau * (2350 + 520 * a) * a)
          breath = (hiAir * 0.44 + (mid - low) * 0.24 + form) * env
        }
        const fade = Math.min(1, t * 20) * Math.min(1, Math.max(0, (8.8 - t) * 8))
        v = (rain + cart + voice + breath) * fade
        break
      }
      case 'busyTone': {
        let tone = 0
        for (const start of [0.05, 0.75, 1.45, 2.12]) {
          const a = t - start
          if (a >= 0 && a < 0.35) {
            const env = Math.min(1, a * 90) * Math.min(1, (0.35 - a) * 90)
            tone += (0.36 * Math.sin(tau * 450 * a) + 0.06 * Math.sin(tau * 900 * a)) * env
          }
        }
        v = tone + (mid - low) * 0.04
        break
      }
      case 'voiceGirlCut': {
        if (t >= 3.65 && t < 3.87) {
          v = 0
          break
        }
        if (t >= 3.87) {
          const a = t - 3.87
          const env = Math.min(1, a * 60) * Math.min(1, Math.max(0, (4.75 - t) * 8))
          v = ((mid - low) * 0.032 + 0.012 * Math.sin(tau * 50 * t)) * env
          break
        }
        const rain = low * 0.115 + (mid - low) * 0.085 + 0.016 * Math.sin(tau * 50 * t)
        let cart = 0
        for (const [start, dur, baseFreq] of [
          [0.12, 0.12, 1680],
          [0.32, 0.12, 1740],
          [0.52, 0.12, 1660],
          [0.76, 0.36, 1590]
        ] as const) {
          const a = t - start
          if (a >= 0 && a < dur) {
            const env = Math.sin((Math.PI * a) / dur)
            const wobble = baseFreq + 90 * Math.sin(tau * 18 * a)
            cart += (0.15 * Math.sin(tau * wobble * a) + 0.07 * Math.sin(tau * wobble * 1.98 * a)) * env
          }
        }
        let voice = 0
        for (const [start, dur, f0] of [
          [1.55, 0.40, 284], [2.18, 0.34, 270], [2.64, 0.38, 258], [3.14, 0.46, 246]
        ] as const) {
          const a = t - start
          if (a >= 0 && a < dur) {
            const e = Math.sin((Math.PI * a) / dur) ** 0.75
            const vib = f0 * (1 + 0.011 * Math.sin(tau * 5.2 * a))
            voice += (0.28 * Math.sin(tau * vib * a) + 0.15 * Math.sin(tau * vib * 2 * a) + 0.08 * Math.sin(tau * vib * 3 * a) + (mid - low) * 0.06) * e
          }
        }
        const fade = Math.min(1, t * 20) * Math.min(1, Math.max(0, (3.65 - t) * 120))
        v = (rain + cart + voice) * fade
        break
      }
      case 'relay': {
        v =
          0.62 * pulse(0.008, 1720, 96, 0.85, -540) +
          0.48 * pulse(0.022, 310, 34, 0.35, -90) +
          0.52 * pulse(0.078, 2340, 118, 0.75, -620) +
          0.26 * pulse(0.092, 165, 22, 0.18, -40)
        break
      }
      case 'voiceShortTail': {
        // Quiet final 0.86s padded tail of "给家里.wav" ending cleanly with soft playback-stop click
        const fade = Math.min(1, t * 25) * Math.min(1, Math.max(0, (0.72 - t) * 14))
        const tailNoise = t < 0.72 ? ((mid - low) * 0.06 + 0.018 * Math.sin(tau * 50 * t)) * fade : 0
        const endClick = 0.24 * pulse(0.73, 1320, 110, 0.65, -360)
        v = tailNoise + endClick
        break
      }
      case 'faxFeed': {
        // Authentic 1999 thermal fax paper-feed stepper whir + gentle paper roller rustle (non-horror office texture)
        const env = Math.min(1, t * 14) * Math.min(1, Math.max(0, (1.48 - t) * 7))
        const stepMod = 0.72 + 0.28 * Math.sin(tau * 18.5 * t)
        const motor = 0.16 * Math.sin(tau * 212 * t) + 0.09 * Math.sin(tau * 424 * t) + 0.05 * Math.sin(tau * 636 * t)
        const roller = (mid - low) * 0.22 * stepMod + (noise - mid) * 0.09
        const paperClick = 0.24 * pulse(0.02, 1180, 82, 0.8, -280) + 0.18 * pulse(1.34, 920, 74, 0.75, -220)
        v = (motor * stepMod + roller) * env + paperClick
        break
      }
      case 'termBeep': {
        // Crisp 1999 Win98 telecom relay terminal double-pip alert
        v =
          0.34 * pulse(0.01, 1568, 22, 0.01) +
          0.11 * pulse(0.01, 3136, 30) +
          0.32 * pulse(0.145, 1975.5, 20, 0.01) +
          0.10 * pulse(0.145, 3951, 28)
        break
      }
      case 'glassTap3': {
        // Three light knuckle taps on server-room glass pane at strictly equal 0.48s intervals (0.10s, 0.58s, 1.06s)
        for (const start of [0.10, 0.58, 1.06] as const) {
          v +=
            0.34 * pulse(start, 1180, 44, 0.12, -80) +
            0.22 * pulse(start, 2640, 56, 0.18, -140) +
            0.26 * pulse(start + 0.002, 245, 28, 0.08, -45)
        }
        break
      }
      case 'chairScrape': {
        // Subtle chair leg lightly brushing across server-room floor
        const env = Math.sin((Math.PI * Math.min(t, 0.56)) / 0.56) ** 0.9
        const sweep = 240 + 135 * Math.sin(tau * 2.4 * t)
        const grain = 0.55 + 0.45 * Math.sin(tau * 34 * t)
        v = (
          (0.16 * Math.sin(tau * sweep * t) + 0.10 * Math.sin(tau * sweep * 1.72 * t)) * grain +
          (mid - low) * 0.34 + low * 0.18
        ) * env
        break
      }
      case 'girlGlassAsk': {
        // Muffled female voice through server-room glass: "爸，那我妈接到了吗？" (8 soft syllables, questioning rise)
        const syllables: readonly (readonly [number, number, number, number])[] = [
          [0.08, 0.24, 282, 268], // 爸
          [0.44, 0.20, 272, 264], // 那
          [0.68, 0.20, 268, 262], // 我
          [0.92, 0.24, 286, 280], // 妈
          [1.20, 0.22, 276, 272], // 接
          [1.46, 0.22, 264, 256], // 到
          [1.72, 0.20, 258, 264], // 了
          [1.96, 0.28, 270, 314]  // 吗？(gentle questioning rise)
        ]
        let voice = 0
        for (const [start, dur, f0a, f0b] of syllables) {
          const a = t - start
          if (a >= 0 && a < dur) {
            const u = a / dur
            const env = Math.sin(Math.PI * u) ** 0.78
            const f0 = f0a + (f0b - f0a) * u
            // Muffled behind glass: stronger fundamental & 2nd harmonic, heavily damped highs
            voice += (
              0.30 * Math.sin(tau * f0 * a) +
              0.15 * Math.sin(tau * f0 * 2 * a) +
              0.04 * Math.sin(tau * f0 * 3 * a) +
              low * 0.06
            ) * env
          }
        }
        v = voice * 0.78 + low * 0.04
        break
      }
      case 'hostReboot': {
        // Relay host power-off mechanical clunk + brief hum dip + COM1 reconnect chirp
        const offClunk = 0.56 * pulse(0.02, 165, 24, 0.35, -60) + 0.44 * pulse(0.028, 1480, 92, 0.8, -420)
        const humDip = t >= 0.05 && t < 0.72
          ? (0.12 * Math.sin(tau * (100 - 45 * t) * t) + low * 0.14) * Math.exp(-(t - 0.05) * 3.8)
          : 0
        const onRelay = 0.42 * pulse(0.84, 1820, 86, 0.6, -380) + 0.28 * pulse(0.86, 280, 28, 0.2)
        const linkChirp = 0.24 * pulse(0.98, 1320, 20, 0.02) + 0.22 * pulse(1.08, 1760, 18, 0.02)
        v = offClunk + humDip + onRelay + linkChirp
        break
      }
      case 'dutyRing1': {
        // Single authentic 1999 office landline desk-phone ring burst (~0.84s), then silence
        if (t >= 0.04 && t < 0.88) {
          const a = t - 0.04
          const env = Math.min(1, a * 85) * Math.min(1, (0.84 - a) * 65)
          const triller = 0.52 + 0.48 * Math.sin(tau * 23 * a)
          v = (
            0.34 * Math.sin(tau * 450 * a) +
            0.22 * Math.sin(tau * 560 * a) +
            0.14 * Math.sin(tau * 1350 * a) +
            0.06 * Math.sin(tau * 2240 * a)
          ) * triller * env
        }
        break
      }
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
}
