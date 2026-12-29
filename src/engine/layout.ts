import type { AppId, Aspect, Box, Pane, Show, State } from './types'
export const sizes = {
  wide: {width:1152, height:648, frameWidth:1920, frameHeight:1080},
  tall: {width:648, height:1152, frameWidth:1080, frameHeight:1920}
}
export const barHeight = 31
export const clamp = (v:number, a:number, b:number) => Math.max(a, Math.min(v,b))
export function layout(aspect:Aspect): Record<AppId,Box> {
  return aspect === 'wide' ? {
    ie:{x:100,y:38,w:774,h:548}, qq:{x:897,y:40,w:232,h:421},
    player:{x:884,y:474,w:255,h:126}, chat:{x:245,y:98,w:581,h:429},
    viewer:{x:167,y:55,w:704,h:528}, notepad:{x:148,y:68,w:540,h:380},
    cmd:{x:126,y:74,w:586,h:374},
    lan:{x:176,y:66,w:564,h:404}, mail:{x:112,y:44,w:726,h:492},
    his:{x:108,y:40,w:738,h:512}
  } : {
    ie:{x:12,y:123,w:624,h:523}, qq:{x:382,y:660,w:250,h:449},
    player:{x:44,y:772,w:286,h:131}, chat:{x:30,y:357,w:588,h:455},
    viewer:{x:11,y:301,w:626,h:510}, notepad:{x:24,y:210,w:600,h:420},
    cmd:{x:22,y:218,w:604,h:428},
    lan:{x:24,y:198,w:600,h:446}, mail:{x:14,y:152,w:620,h:508},
    his:{x:12,y:144,w:624,h:524}
  }
}
export const people = (show:Show) => show.assets.groups.flatMap(g => g.friends)
export function initialState(show:Show,aspect:Aspect):State {
  const init = show.initial
  const boxes = layout(aspect)
  const windows = {} as Record<AppId,Pane>
  for (const id of Object.keys(boxes) as AppId[]) {
    const i = init.windows.indexOf(id)
    windows[id] = {...boxes[id], open:i>=0, mini:false, max:false, z:i+1}
  }
  const mailItems = (show.assets.mail?.items ?? []).map(item => ({...item, body:[...item.body]}))
  const hisRecords = (show.assets.his?.records ?? []).map(rec => ({...rec, notes:[...rec.notes]}))
  return {
    aspect, windows, top:init.windows.length, dialogs:[], clock:init.clock,
    messages:[...init.messages], friend:init.friend, ip:false, unread:'', draft:'', ime:null,
    playing:init.playing, stuck:false, shake:false, glitch:0, typing:false, start:false,
    web:{page:init.page,progress:1,scroll:0,history:[init.page],index:0},
    folded:show.assets.groups.map(g=>!!g.folded), qqTab:0, photo:{zoom:1,x:.5,y:.5}, revision:0,
    notepad:{
      file:init.notepadFile ?? show.assets.notepad?.file ?? '上机记录.txt',
      text:init.notepadText ?? show.assets.notepad?.initial ?? '',
      typing:false
    },
    cmd:{
      text:init.cmdText ?? show.assets.cmd?.initial ?? 'Microsoft Windows XP [版本 5.1.2600]\n(C) 版权所有 1985-2001 Microsoft Corp.\n\nC:\\Documents and Settings\\Seat17>',
      typing:false
    },
    lan:{
      hosts:(show.assets.lan?.hosts ?? []).map(h => ({...h})),
      messages:(show.assets.lan?.messages ?? []).map(m => ({...m}))
    },
    mail:{
      items:mailItems,
      selectedId:show.assets.mail?.selectedId ?? mailItems[0]?.id ?? ''
    },
    radio:{
      listeners:show.assets.radio?.listeners ?? 16,
      live:show.assets.radio?.live ?? true,
      micMuted:show.assets.radio?.live===false,
      posts:(show.assets.radio?.posts ?? []).map(p => ({...p}))
    },
    his:{
      query:show.assets.his?.initialQuery ?? '',
      typing:false,
      records:hisRecords,
      selectedId:show.assets.his?.selectedId ?? hisRecords[0]?.id ?? ''
    },
    blackout:false, bsod:null, titlecard:null, hijacked:false
  }
}
export function errorOrigin(aspect:Aspect,n:number,kind:'error'|'av'='error'):Box {
  const {width,height} = sizes[aspect]
  const w=kind==='av'?396:354,h=kind==='av'?192:145
  const step=n%9
  if(kind==='av') {
    const ox=aspect==='wide'?140+step*34:30+step*18
    const oy=aspect==='wide'?82+step*26:96+step*26
    return {x:clamp(width/2-w/2+ox,14,width-w-14),y:clamp(height/2-h/2+oy,20,height-barHeight-h-16),w,h}
  }
  return {x:clamp(width/2-w/2 + (step-3)*(aspect==='wide'?45:22),14,width-w-14),
    y:clamp(height/2-h/2+(step-3)*30,20,height-barHeight-h-16),w,h}
}
