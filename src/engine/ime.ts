import type { IME,KeyStep } from './types'

// The choices are supplied by the script. A recording never depends on an OS dictionary.
export interface Stroke { wait:number; sound:boolean; ime:IME|null; append?:string; erase?:boolean }
export function* strokes(steps:KeyStep[], pace=1):Generator<Stroke> {
  const scale = pace === 1 ? (ms:number) => ms : (ms:number) => Math.max(24, Math.round(ms * pace))
  let n=0
  for(const step of steps){
    const base={sound:true,ime:null}
    if ('pause' in step) yield {...base,wait:scale(step.pause),sound:false}
    else if ('erase' in step) {
      for(let i=0;i<step.erase;i++) yield {...base,wait:scale(i===0?205:92),erase:true}
    } else if ('literal' in step) {
      for(const char of step.literal) yield {...base,wait:scale(step.interval??175),append:char}
    } else {
      if(!step.words[step.pick??0]) throw Error('无效的输入法候选项 '+step.spell)
      let pinyin=''
      for(const c of step.spell) {
        pinyin+=c
        const wait=scale((step.interval??117)+[22,-12,6,-24,33,5][n++%6])
        yield {sound:true,wait,ime:{pinyin,words:pinyin===step.spell?step.words:[],selected:0}}
      }
      const selected=step.pick??0
      yield {sound:false,ime:{pinyin,words:step.words,selected},wait:scale(step.hold??290)}
      yield {...base,wait:scale(step.commit??134),append:step.words[selected]}
    }
  }
}
