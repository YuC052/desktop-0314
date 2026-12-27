import { createRoot } from 'react-dom/client'
import { Director } from './engine/director'
import { demo } from './scripts/demo'
import { StageContext } from './components/context'
import { Stage } from './components/Stage'
import './styles/stage.css'
import './styles/xp.css'
import './styles/ie.css'
import './styles/qq.css'
import './styles/media.css'

const qs=new URLSearchParams(location.search)
const director=new Director(demo,qs.get('aspect')==='9:16'?'tall':'wide')
createRoot(document.getElementById('root')!).render(
  <StageContext.Provider value={director}>
    <Stage clean={qs.has('clean')} autoplay={qs.has('autoplay')}/>
  </StageContext.Provider>
)
