/// <reference types="vite/client" />

declare global {
  interface Window {
    __EMBEDDED_SFX__?: Partial<Record<string, string>>
  }
}

export {}
