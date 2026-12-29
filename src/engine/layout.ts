import { cloneFileSystem } from '../desktop/filesystem'
import type { AppId, Aspect, Box, DialupState, Pane, PostOfficeState, Show, State, StationState } from './types'
export const sizes = {
  classic: {width:1024, height:768, frameWidth:1440, frameHeight:1080},
  wide: {width:1152, height:648, frameWidth:1920, frameHeight:1080},
  tall: {width:648, height:1152, frameWidth:1080, frameHeight:1920}
}
export const barHeight = 31
export const clamp = (v:number, a:number, b:number) => Math.max(a, Math.min(v,b))
export function layout(aspect:Aspect): Record<AppId,Box> {
  if (aspect === 'classic') {
    return {
      ie:{x:98,y:34,w:658,h:610}, qq:{x:766,y:34,w:246,h:488},
      player:{x:758,y:540,w:254,h:126}, chat:{x:174,y:112,w:582,h:466},
      viewer:{x:104,y:46,w:652,h:556}, notepad:{x:138,y:84,w:546,h:420},
      cmd:{x:120,y:90,w:590,h:410},
      lan:{x:146,y:80,w:580,h:454}, mail:{x:98,y:40,w:658,h:562},
      his:{x:98,y:36,w:658,h:588},
      explorer:{x:102,y:46,w:654,h:540},
      station:{x:98,y:36,w:656,h:586},
      dialup:{x:584,y:428,w:404,h:244},
      postoffice:{x:106,y:36,w:744,h:616}
    }
  }
  return aspect === 'wide' ? {
    ie:{x:100,y:38,w:774,h:548}, qq:{x:897,y:40,w:232,h:421},
    player:{x:884,y:474,w:255,h:126}, chat:{x:245,y:98,w:581,h:429},
    viewer:{x:167,y:55,w:704,h:528}, notepad:{x:148,y:68,w:540,h:380},
    cmd:{x:126,y:74,w:586,h:374},
    lan:{x:176,y:66,w:564,h:404}, mail:{x:112,y:44,w:726,h:492},
    his:{x:108,y:40,w:738,h:512},
    explorer:{x:142,y:52,w:692,h:468},
    station:{x:106,y:38,w:748,h:516},
    dialup:{x:702,y:332,w:404,h:244},
    postoffice:{x:112,y:34,w:760,h:548}
  } : {
    ie:{x:12,y:123,w:624,h:523}, qq:{x:382,y:660,w:250,h:449},
    player:{x:44,y:772,w:286,h:131}, chat:{x:30,y:357,w:588,h:455},
    viewer:{x:11,y:301,w:626,h:510}, notepad:{x:24,y:210,w:600,h:420},
    cmd:{x:22,y:218,w:604,h:428},
    lan:{x:24,y:198,w:600,h:446}, mail:{x:14,y:152,w:620,h:508},
    his:{x:12,y:144,w:624,h:524},
    explorer:{x:16,y:168,w:616,h:486},
    station:{x:12,y:140,w:624,h:526},
    dialup:{x:120,y:696,w:408,h:248},
    postoffice:{x:12,y:136,w:624,h:560}
  }
}
export const people = (show:Show) => show.assets.groups.flatMap(g => g.friends)
export function initialState(show:Show,aspect:Aspect):State {
  const init = show.initial
  const boxes = layout(aspect)
  const hints = show.assets.desktopProfile?.windowHints?.[aspect]
  const windows = {} as Record<AppId,Pane>
  for (const id of Object.keys(boxes) as AppId[]) {
    const i = init.windows.indexOf(id)
    windows[id] = {...boxes[id], ...(hints?.[id] ?? {}), open:i>=0, mini:false, max:false, z:i+1}
  }
  const mailItems = (show.assets.mail?.items ?? []).map(item => ({...item, body:[...item.body]}))
  const hisRecords = (show.assets.his?.records ?? []).map(rec => ({...rec, notes:[...rec.notes]}))
  const fs = show.assets.desktopProfile?.filesystem ? cloneFileSystem(show.assets.desktopProfile.filesystem) : undefined
  const initFolderId = fs?.rootFolderId ?? ''
  const initFolder = initFolderId && fs ? fs.folders[initFolderId] : undefined
  const stCfg = show.assets.station
  const station: StationState = {
    mode: stCfg?.mode ?? 'ticket',
    title: stCfg?.title ?? '东河老站票证检索系统 v1.9',
    terminal: stCfg?.terminal ?? 'STATION-06 (10.14.6.17)',
    operator: stCfg?.operator ?? '许言',
    initialQuery: stCfg?.initialQuery ?? '',
    query: stCfg?.initialQuery ?? '',
    typing: false,
    trainCode: stCfg?.trainCode ?? 'K314',
    trainStatus: stCfg?.trainStatus ?? '已停开',
    countdown: stCfg?.countdown ?? '00:05:14',
    checkedIn: stCfg?.checkedIn ?? 142,
    escortCount: stCfg?.escortCount ?? 1,
    seatNote: stCfg?.seatNote ?? '',
    seatDragged: stCfg?.seatDragged ?? false,
    printQueue: (stCfg?.printQueue ?? []).map(j => ({...j})),
    leftTrack: stCfg?.leftTrack ?? '苏禾_2004试音带.wav',
    rightTrack: stCfg?.rightTrack ?? 'K314_1999站台底带.wav',
    audioPlayhead: stCfg?.audioPlayhead ?? 0,
    audioSlow: stCfg?.audioSlow ?? false,
    audioSelectionStart: stCfg?.audioSelectionStart ?? 0,
    audioSelectionEnd: stCfg?.audioSelectionEnd ?? 8,
    audioHatchedSilence: stCfg?.audioHatchedSilence ?? false,
    audioCaption: stCfg?.audioCaption ?? '',
    audioSavedLabel: stCfg?.audioSavedLabel ?? '',
    pickupNo: stCfg?.pickupNo ?? '',
    recipient: stCfg?.recipient ?? '',
    padDisconnected: stCfg?.padDisconnected ?? false,
    personArrived: stCfg?.personArrived ?? false,
    luggageArrived: stCfg?.luggageArrived ?? false,
    consignNote: stCfg?.consignNote ?? '',
    nodesLit: stCfg?.nodesLit ?? 5,
    destNote: stCfg?.destNote ?? ''
  }
  const duCfg = show.assets.dialup
  const dialup: DialupState = {
    title: duCfg?.title ?? '163 拨号网络 - 东河旧邮电局三楼',
    number: duCfg?.number ?? '163（东河邮电专线 · 17席）',
    user: duCfg?.user ?? 'postoffice17',
    status: duCfg?.status ?? '准备拨号 163...',
    connected: duCfg?.connected ?? false,
    step: duCfg?.step ?? 0
  }
  const poCfg = show.assets.postoffice
  const postoffice: PostOfficeState = {
    title: poCfg?.title ?? '超级终端 - 东河旧邮电局三楼第17路转报席',
    portLabel: poCfg?.portLabel ?? 'COM1 · 9600-8-N-1 · NODE-01',
    mode: poCfg?.mode ?? 'hyperterm',
    liveYear: poCfg?.liveYear ?? '2011',
    liveDate: poCfg?.liveDate ?? '2011-01-07',
    liveOfficer: poCfg?.liveOfficer ?? '沈砚',
    archiveYear: poCfg?.archiveYear ?? '1999',
    archiveDate: poCfg?.archiveDate ?? '1999-03-13',
    archiveOfficer: poCfg?.archiveOfficer ?? '沈砚',
    filePath: poCfg?.filePath ?? 'D:\\2006_未接转存\\给家里.wav',
    recordingId: poCfg?.recordingId ?? 'REC-19990313-0314-17',
    channel: poCfg?.channel ?? null,
    playhead: poCfg?.playhead ?? 0,
    caption: poCfg?.caption ?? '',
    callStatus: poCfg?.callStatus ?? '未接',
    visibleNodes: poCfg?.visibleNodes ?? 0,
    nodesAligned: poCfg?.nodesAligned ?? false,
    subMode: poCfg?.subMode ?? 'monitor',
    replayDate: poCfg?.replayDate ?? '1999年3月13日',
    replayTime: poCfg?.replayTime ?? '07:43',
    dutyOfficer: poCfg?.dutyOfficer ?? '沈砚（渡口值班员）',
    lineNote: poCfg?.lineNote ?? '',
    lineBusy: poCfg?.lineBusy ?? false,
    maxSec: poCfg?.maxSec ?? 12,
    breathVisible: poCfg?.breathVisible ?? false,
    trimPoint: poCfg?.trimPoint ?? 10.5,
    nudgedSteps: poCfg?.nudgedSteps ?? 0,
    trimCut: poCfg?.trimCut ?? false,
    rainGapMarked: poCfg?.rainGapMarked ?? false,
    padTo8s: poCfg?.padTo8s ?? false,
    savedFiles: (poCfg?.savedFiles ?? []).map(f => ({...f})),
    receiptChoice: poCfg?.receiptChoice ?? 'proxy',
    receiptSaved: poCfg?.receiptSaved ?? false,
    girlQuote: poCfg?.girlQuote ?? '先别告诉他我在哪儿',
    deliveryStage: poCfg?.deliveryStage ?? 0,
    loopEnabled: poCfg?.loopEnabled ?? false,
    playCount: poCfg?.playCount ?? 41,
    faxVisible: poCfg?.faxVisible ?? false,
    faxFeed: poCfg?.faxFeed ?? 0,
    faxNotice: poCfg?.faxNotice ? { ...poCfg.faxNotice } : null,
    trialRule: poCfg?.trialRule ?? 'return',
    trialScope: poCfg?.trialScope ?? 'single',
    trialHintVisible: poCfg?.trialHintVisible ?? false,
    trialSaved: poCfg?.trialSaved ?? false,
    trialAffectedRows: poCfg?.trialAffectedRows ?? 1,
    trialRows: (poCfg?.trialRows ?? []).map(r => ({ ...r })),
    fullLoadLed: poCfg?.fullLoadLed ?? false,
    hostState: poCfg?.hostState ?? 'online',
    micStatus: poCfg?.micStatus ?? '未接入',
    lineStatus: poCfg?.lineStatus ?? '待机',
    micLevel: poCfg?.micLevel ?? 0,
    lineLevel: poCfg?.lineLevel ?? 0,
    hostLog: [...(poCfg?.hostLog ?? [])]
  }
  return {
    aspect, windows, top:init.windows.length, dialogs:[], clock:init.clock,
    messages:[...init.messages], friend:init.friend, ip:false, unread:'', draft:'', drafts:{}, ime:null,
    oicqToast:null, stageSub:'',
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
    explorer:{
      folderId:initFolderId,
      selectedId:initFolder?.files[0]?.id ?? '',
      viewMode:initFolder?.viewMode ?? 'details',
      reopenCounts:{},
      filesystem:fs
    },
    station,
    dialup,
    postoffice,
    osTheme:init.osTheme ?? 'xp',
    voiceCall:null,
    viewer:null,
    tremor:show.assets.desktopProfile?.typingHabit.baseTremor ?? 0,
    blackout:false, bsod:null, titlecard:null, hijacked:false
  }
}
export function errorOrigin(aspect:Aspect,n:number,kind:'error'|'av'='error'):Box {
  const {width,height} = sizes[aspect]
  const w=kind==='av'?396:354,h=kind==='av'?192:145
  const step=n%9
  if(kind==='av') {
    const ox=aspect==='tall'?30+step*18:aspect==='classic'?90+step*30:140+step*34
    const oy=aspect==='tall'?96+step*26:82+step*26
    return {x:clamp(width/2-w/2+ox,14,width-w-14),y:clamp(height/2-h/2+oy,20,height-barHeight-h-16),w,h}
  }
  return {x:clamp(width/2-w/2 + (step-3)*(aspect==='tall'?22:aspect==='classic'?38:45),14,width-w-14),
    y:clamp(height/2-h/2+(step-3)*30,20,height-barHeight-h-16),w,h}
}
