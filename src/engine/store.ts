import { errorOrigin,initialState,layout,people } from './layout'
import type { AppId,Aspect,AvMeta,Page,Pane,Show,State } from './types'

export class Store {
  private value:State
  private listeners=new Set<()=>void>()
  constructor(readonly show:Show, aspect:Aspect) {this.value=initialState(show,aspect)}
  get = ()=>this.value
  subscribe = (fn:()=>void)=>{this.listeners.add(fn); return ()=>{this.listeners.delete(fn)}}
  patch = (changes:Partial<State>)=>{
    this.value={...this.value,...changes}
    this.listeners.forEach(fn=>fn())
  }
  reset(aspect:Aspect){
    this.patch({...initialState(this.show,aspect), revision:this.value.revision+1})
  }
  fit(aspect:Aspect){
    const windows={...this.value.windows}
    const boxes=layout(aspect)
    const hints=this.show.assets.desktopProfile?.windowHints?.[aspect]
    for(const id of Object.keys(boxes) as AppId[]) windows[id]={...windows[id],...boxes[id],...(hints?.[id] ?? {})}
    const dialogs=this.value.dialogs.map((d,i)=>({...d,...errorOrigin(aspect,i,d.kind)}))
    this.patch({aspect,windows,dialogs})
  }
  pane(id:AppId, delta:Partial<Pane>) {
    const windows=this.value.windows
    this.patch({windows:{...windows,[id]:{...windows[id],...delta}}})
  }
  front() {
    const s=this.value
    return Math.max(0,...Object.values(s.windows).map(w=>w.open&&!w.mini?w.z:0),...s.dialogs.map(d=>d.z))
  }
  open(id:AppId) {
    const s=this.value, z=s.top+1
    this.patch({top:z,start:false,windows:{...s.windows,[id]:{...s.windows[id],open:true,mini:false,z}}})
  }
  close(id:AppId) {
    this.pane(id,{open:false,mini:false})
    if(id==='chat') this.patch({ip:false,ime:null,typing:false})
    if(id==='player') this.patch({playing:false})
    if(id==='viewer') this.patch({photo:{x:.5,y:.5,zoom:1}})
    if(id==='notepad') this.patch({notepad:{...this.value.notepad,typing:false}})
    if(id==='cmd') this.patch({cmd:{...this.value.cmd,typing:false}})
    if(id==='his') this.patch({his:{...this.value.his,typing:false}})
    if(id==='station') this.patch({station:{...this.value.station,typing:false}})
  }
  openFolder(folderId:string) {
    const cur=this.value.explorer
    const fs=cur.filesystem
    const folder=fs?.folders[folderId]
    if(!folder) return
    const nextCount=(cur.reopenCounts[folderId] ?? 0) + 1
    // Subtle narrative growth: files with `growsKb` quietly grow each time the folder is reopened.
    const nextFolders = { ...fs.folders }
    if (nextCount > 1) {
      nextFolders[folderId] = {
        ...folder,
        files: folder.files.map(f => f.growsKb ? { ...f, sizeKb: f.sizeKb + f.growsKb } : f)
      }
    }
    this.patch({
      explorer: {
        ...cur,
        folderId,
        selectedId: nextFolders[folderId].files[0]?.id ?? '',
        viewMode: folder.viewMode,
        reopenCounts: { ...cur.reopenCounts, [folderId]: nextCount },
        filesystem: { ...fs, folders: nextFolders }
      }
    })
    this.open('explorer')
  }
  friend(id:string){
    return people(this.show).find(p=>p.id===id)
  }
  chat(id:string) {
    if(!this.friend(id))throw Error('好友不存在 '+id)
    const s=this.value
    const same=id===s.friend
    const drafts=same?s.drafts:{...s.drafts,[s.friend]:s.draft}
    this.patch({friend:id,unread:s.unread===id?'':s.unread,ip:false,draft:same?s.draft:(drafts[id]??''),drafts,ime:null,typing:false})
    this.open('chat')
  }
  send() {
    const {friend,draft,drafts,messages,clock}=this.value
    if (draft.trim()) this.patch({draft:'',drafts:{...drafts,[friend]:''},ime:null,messages:[...messages,{from:'me',text:draft,time:clock,to:friend}]})
  }
  error(title:string,text:string) {
    const s=this.value,z=s.top+1
    const {x,y}=errorOrigin(s.aspect,s.dialogs.length,'error')
    this.patch({top:z,dialogs:[...s.dialogs,{id:z,title,text,x,y,z,kind:'error'}]})
  }
  avAlert(title:string,text:string,av:AvMeta) {
    const s=this.value,z=s.top+1
    const {x,y}=errorOrigin(s.aspect,s.dialogs.length,'av')
    this.patch({top:z,dialogs:[...s.dialogs,{id:z,title,text,x,y,z,kind:'av',av}]})
  }
  dialog(id:number,pos?:Partial<{x:number;y:number;z:number}>) {
    const s=this.value
    this.patch({top:Math.max(s.top,pos?.z??0),dialogs:pos?s.dialogs.map(d=>d.id===id?{...d,...pos}:d):s.dialogs.filter(d=>d.id!==id)})
  }
  navigate(page:Page, progress=1, index?:number) {
    const w=this.value.web
    const history=index===undefined?[...w.history.slice(0,w.index+1),page]:w.history
    this.patch({web:{page,progress,history,index:index??history.length-1,scroll:0}})
  }
  scroll(scroll:number) { this.patch({web:{...this.value.web,scroll}}) }
}
