import { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Director } from './engine/director'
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
const initialAspect: Aspect = qs.get('aspect') === '9:16' ? 'tall' : 'wide'
const initialEpisode = findEpisode(qs.get('ep'))
const initialClean = qs.has('clean')
const initialAutoplay = qs.has('autoplay')

function App() {
  const [episodeId, setEpisodeId] = useState(initialEpisode.id)
  const aspectRef = useRef<Aspect>(initialAspect)
  const episode = useMemo(() => findEpisode(episodeId), [episodeId])
  const director = useMemo(() => new Director(episode.show, aspectRef.current), [episode])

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
