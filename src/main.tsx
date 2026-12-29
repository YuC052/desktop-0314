import { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Director } from './engine/director'
import { sizes } from './engine/layout'
import type { Aspect } from './engine/types'
import { episodes, findEpisode } from './scripts/episodes'
import { StageContext } from './components/context'
import { Stage } from './components/Stage'
import './styles/stage.css'
import './styles/xp.css'
import './styles/ie.css'
import './styles/qq.css'
import './styles/media.css'

const qs = new URLSearchParams(location.search)
function parseAspect(raw: string | null): Aspect {
  if (raw === '16:9' || raw === 'wide') return 'wide'
  if (raw === '9:16' || raw === 'tall') return 'tall'
  return 'classic'
}
const initialAspect: Aspect = parseAspect(qs.get('aspect'))
const initialEpisode = findEpisode(qs.get('ep'))
const initialCapture = qs.has('capture')
const initialClean = qs.has('clean') || initialCapture
const initialAutoplay = qs.has('autoplay') && !initialCapture

async function settleMicrotasks(hops = 20) {
  for (let i = 0; i < hops; i++) await Promise.resolve()
}
function nextPaint() {
  return new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
}

function App() {
  const [episodeId, setEpisodeId] = useState(initialEpisode.id)
  const aspectRef = useRef<Aspect>(initialAspect)
  const episode = useMemo(() => findEpisode(episodeId), [episodeId])
  const director = useMemo(() => {
    const d = new Director(episode.show, aspectRef.current)
    if (initialCapture) {
      d.clock.manual = true
      d.audio.setCapture(true)
    }
    return d
  }, [episode])

  useEffect(() => {
    if (!initialCapture) return
    const dim = sizes[director.store.get().aspect]
    const snap = () => {
      const st = director.get()
      return { now: director.clock.now, done: st.done, fault: st.fault, scene: st.scene }
    }
    let cachedAudioB64 = ''
    window.__RENDER_STAGE__ = {
      duration: director.duration,
      width: dim.frameWidth,
      height: dim.frameHeight,
      episode: { id: episode.id, code: episode.code, title: episode.title, season: episode.season },
      catalog: episodes.map(ep => ({
        id: ep.id,
        code: ep.code,
        title: ep.title,
        season: ep.season,
        aliases: [...(ep.aliases ?? [])]
      })),
      async start() {
        director.seek(0, true)
        await settleMicrotasks()
        director.paintNow()
        await nextPaint()
        return snap()
      },
      async step(deltaMs: number, forceFlush = false) {
        director.clock.step(deltaMs, forceFlush)
        await settleMicrotasks()
        if (!director.get().done) director.paintNow()
        await nextPaint()
        return snap()
      },
      async exportAudio(durationMs?: number) {
        const res = await director.audio.renderWavBase64(durationMs ?? director.duration)
        cachedAudioB64 = res.base64
        return {
          length: cachedAudioB64.length,
          durationSec: res.durationSec,
          oneshots: res.oneshots,
          tapeSegments: res.tapeSegments
        }
      },
      readAudioChunk(offset: number, size: number) {
        return cachedAudioB64.slice(offset, offset + size)
      },
      clearAudioBuffer() {
        cachedAudioB64 = ''
      }
    }
    return () => {
      cachedAudioB64 = ''
      delete window.__RENDER_STAGE__
    }
  }, [director, episode])

  useEffect(() => {
    document.title = `${episode.code} ${episode.title} · 千禧年中文互联网桌面怪谈`
    if (location.protocol !== 'file:') {
      const next = new URLSearchParams(location.search)
      next.set('ep', episode.id)
      const query = next.toString()
      history.replaceState(null, '', `${location.pathname}${query ? '?' + query : ''}`)
    }
  }, [episode])

  return (
    <StageContext.Provider value={director}>
      <Stage
        key={episode.id}
        clean={initialClean}
        autoplay={initialAutoplay}
        episodes={episodes}
        episodeId={episode.id}
        onEpisodeChange={setEpisodeId}
        onAspectChange={next => {
          aspectRef.current = next
        }}
      />
    </StageContext.Provider>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
