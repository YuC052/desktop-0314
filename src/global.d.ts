/// <reference types="vite/client" />

declare global {
  interface Window {
    __EMBEDDED_SFX__?: Partial<Record<string, string>>
    __RENDER_STAGE__?: {
      duration: number
      width: number
      height: number
      episode: { id: string; code: string; title: string; season: number }
      catalog: { id: string; code: string; title: string; season: number; aliases: string[] }[]
      start: () => Promise<{ now: number; done: boolean; fault: string; scene: number }>
      step: (deltaMs: number, forceFlush?: boolean) => Promise<{ now: number; done: boolean; fault: string; scene: number }>
      exportAudio: (durationMs?: number) => Promise<{ length: number; durationSec: number; oneshots: number; tapeSegments: number }>
      readAudioChunk: (offset: number, size: number) => string
      clearAudioBuffer: () => void
    }
  }
}

export {}
