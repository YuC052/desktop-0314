import { createContext,useContext,useSyncExternalStore } from 'react'
import type { Director } from '../engine/director'
export const StageContext=createContext<Director|null>(null)
export function useDirector(){
  const ctx=useContext(StageContext)
  if(!ctx)throw Error('未连接导演')
  return ctx
}
export function useStage(){
  const d=useDirector()
  const s=useSyncExternalStore(d.store.subscribe,d.store.get)
  return {d,s,store:d.store,assets:d.show.assets}
}
