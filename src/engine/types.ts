export type AppId = 'ie' | 'qq' | 'chat' | 'player' | 'viewer' | 'notepad' | 'cmd' | 'lan' | 'mail' | 'his'
export type Aspect = 'wide' | 'tall'
export type Glitch = 0 | 1 | 2 | 3
export type Sound =
  | 'qq' | 'knock' | 'key' | 'click' | 'double' | 'error' | 'noise' | 'tape'
  | 'alarm' | 'bsod' | 'heartbeat' | 'lan' | 'radio' | 'dialup' | 'beeper' | 'printer'
export type Page = 'forum' | 'news' | 'missing' | 'broken' | 'qzone' | 'radio' | 'tianya'
export type Face = 'boy' | 'girl' | 'cat' | 'flower' | 'sun' | 'dog' | 'moon' | 'duck' | 'star'
export type Presence = '在线' | '离开' | '离线' | '隐身'
export interface Point { x: number; y: number }
export interface Box extends Point { w: number; h: number }
export interface Pane extends Box { z: number; open: boolean; mini: boolean; max: boolean }
export interface Profile {
  id: string; nick: string; number: string; face: Face; signature: string
  status: Presence; ip: string; location: string
}
export interface ChatLine { from: string; to?: string; time: string; text: string; photo?: boolean }
export interface Post { author: string; date: string; text: string; photo?: boolean; page?: Page; link?: string }
export interface QzoneData {
  owner: string
  ownerNick?: string
  ownerNumber?: string
  ownerFace?: Face
  ownerStatus?: Presence
  readCount?: number
  subtitle: string
  mood: string
  entryTitle: string
  entryDate: string
  entryLines: string[]
  albumTitle: string
  visitors: { name: string; face: Face; time: string; note: string; eerie?: boolean }[]
  guestbook: { author: string; time: string; text: string }[]
}
export interface LanHost {
  id: string
  host: string
  user: string
  ip: string
  group: string
  online: boolean
  eerie?: boolean
}
export interface LanMessage {
  fromHost: string
  fromIp: string
  time: string
  text: string
  eerie?: boolean
}
export interface LanData {
  title?: string
  selfHost: string
  hosts: LanHost[]
  messages: LanMessage[]
}
export interface MailItem {
  id: string
  from: string
  fromAddr: string
  to: string
  subject: string
  date: string
  body: string[]
  unread?: boolean
  eerie?: boolean
  attachment?: string
  openApp?: AppId
}
export interface MailData {
  clientTitle?: string
  account: string
  folder?: string
  items: MailItem[]
  selectedId?: string
}
export interface RadioPost {
  author: string
  time: string
  text: string
  song?: string
  eerie?: boolean
}
export interface RadioData {
  station: string
  freq: string
  program: string
  host: string
  listeners: number
  live: boolean
  statusText: string
  notice: string
  studioLabel: string
  posts: RadioPost[]
}
export interface HisRecord {
  id: string
  caseNo: string
  patient: string
  gender: string
  birthDate: string
  admitDate: string
  department: string
  status: string
  doctor: string
  guardian: string
  items: string
  notes: string[]
  eerie?: boolean
  evidencePhoto?: string
}
export interface HisData {
  title?: string
  terminal: string
  operator: string
  initialQuery?: string
  records: HisRecord[]
  selectedId?: string
}
export interface TianyaPost {
  author: string
  date: string
  text: string
  photo?: boolean
  page?: Page
  link?: string
  eerie?: boolean
}
export interface TianyaData {
  board: string
  title: string
  clicks: number
  replies: number
  year?: string
  posts: TianyaPost[]
}
export interface DesktopSlot {
  app: 'lan' | 'mail' | 'his'
  label: string
  domId: string
}
export interface Props {
  me: Profile
  qqTitle?: string
  groups: { name: string; folded?: boolean; friends: Profile[] }[]
  web: Partial<Record<Page, { title: string; url: string }>> & Record<'forum' | 'news' | 'missing' | 'broken' | 'qzone', { title: string; url: string }>
  forum: { bar: string; title: string; year?: string; posts: Post[] }
  news: { site: string; title: string; date: string; article: string[] }
  brokenText?: string
  qzone?: QzoneData
  radio?: RadioData
  tianya?: TianyaData
  his?: HisData
  notepad?: { file: string; initial: string }
  cmd?: { initial: string }
  lan?: LanData
  mail?: MailData
  desktopSlot?: DesktopSlot
  track: { name: string; length: number; lyrics: [number, string][] }
  photo: { name: string; src: string; date: string }
  wallpaper: string
}
export interface IME { pinyin: string; words: string[]; selected: number }
export interface AvMeta { threat: string; file: string; level?: string }
export interface Dialog extends Point {
  id: number; title: string; text: string; z: number
  kind?: 'error' | 'av'; av?: AvMeta
}
export interface BSODState { code: string; file: string; lines: string[] }
export interface TitleCardState { title: string; subtitle?: string; date?: string }
export interface Initial {
  clock: string; date: string; friend: string; page: Page; windows: AppId[]
  messages: ChatLine[]; playing: boolean
  notepadFile?: string; notepadText?: string; cmdText?: string
}
export type QQTab = 0 | 1 | 2
export interface State {
  aspect: Aspect; clock: string; friend: string; messages: ChatLine[]
  windows: Record<AppId, Pane>; top: number; dialogs: Dialog[]
  web: { page: Page; progress: number; scroll: number; history: Page[]; index: number }
  folded: boolean[]; qqTab: QQTab; unread: string; ip: boolean; draft: string; ime: IME | null
  playing: boolean; stuck: boolean; shake: boolean; typing: boolean; start: boolean
  photo: Point & { zoom: number }; glitch: Glitch; revision: number
  notepad: { file: string; text: string; typing: boolean }
  cmd: { text: string; typing: boolean }
  lan: { hosts: LanHost[]; messages: LanMessage[] }
  mail: { items: MailItem[]; selectedId: string }
  radio: { listeners: number; live: boolean; micMuted: boolean; posts: RadioPost[] }
  his: { query: string; typing: boolean; records: HisRecord[]; selectedId: string }
  blackout: boolean; bsod: BSODState | null; titlecard: TitleCardState | null; hijacked: boolean
}
export type Ease = 'linear' | 'inOut' | 'out' | 'slow'
export type Speed = 1 | 2 | 4
export type KeyStep =
  | { spell: string; words: string[]; pick?: number; interval?: number; hold?: number }
  | { pause: number } | { erase: number } | { literal: string }
export type Action =
  | ['wait', number] | ['sound', Sound] | ['clock', string]
  | ['move', string, number, number?, number?]
  | ['hijack', string, number, number?, number?]
  | ['click', ('single' | 'double')?]
  | ['focus', string, number, number, Ease?] | ['reset', number?]
  | ['scroll', number, number] | ['navigate', Page, number]
  | ['open', AppId] | ['close', AppId] | ['chat', string]
  | ['alert', ChatLine] | ['message', ChatLine] | ['ip', boolean] | ['shake', number]
  | ['type', KeyStep[]] | ['send'] | ['zoom', number, number, number, number]
  | ['tape', boolean] | ['play', boolean] | ['glitch', Glitch]
  | ['error', string, string]
  | ['av', { title: string; threat: string; file: string; detail: string; level?: string }]
  | ['notepad', string, string?]
  | ['notepadType', string, number?]
  | ['cmd', string]
  | ['cmdLine', string]
  | ['cmdType', string, number?]
  | ['lanHost', LanHost]
  | ['lanMsg', LanMessage]
  | ['mailReceive', MailItem]
  | ['mailSelect', string]
  | ['radioState', { listeners?: number; live?: boolean; micMuted?: boolean }]
  | ['radioPost', RadioPost]
  | ['hisQuery', string, number?]
  | ['hisAdd', HisRecord]
  | ['hisSelect', string]
  | ['blackout', boolean]
  | ['bsod', BSODState | null]
  | ['titlecard', TitleCardState | null]
export interface Scene { title: string; duration: number; actions: Action[] }
export interface Show { assets: Props; initial: Initial; scenes: Scene[] }
export interface Episode {
  id: string
  code: string
  season: number
  seasonTitle: string
  era: string
  title: string
  tagline: string
  aliases?: string[]
  show: Show
}
export interface Snapshot {
  scene: number; time: number; running: boolean; speed: Speed; done: boolean; fault: string
}
