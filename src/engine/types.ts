import type { DesktopProfile } from '../desktop/profiles'
import type { VirtualFileSystem } from '../desktop/filesystem'
import type { DesktopShortcut } from '../desktop/shortcuts'

export type AppId = 'ie' | 'qq' | 'chat' | 'player' | 'viewer' | 'notepad' | 'cmd' | 'lan' | 'mail' | 'his' | 'explorer' | 'station' | 'dialup' | 'postoffice'
export type Aspect = 'classic' | 'wide' | 'tall'
export type OsTheme = 'xp' | 'win98'
export type Glitch = 0 | 1 | 2 | 3
export type Sound =
  | 'qq' | 'knock' | 'key' | 'click' | 'double' | 'error' | 'noise' | 'tape'
  | 'alarm' | 'bsod' | 'heartbeat' | 'lan' | 'radio' | 'dialup' | 'beeper' | 'printer'
  | 'train' | 'cart' | 'ring3' | 'disconnect'
  | 'lock' | 'dialup163' | 'voiceGirl' | 'throatEn' | 'hangup' | 'ringback8s' | 'throatSingle' | 'fan'
  | 'operator1999' | 'voiceGirlFull' | 'busyTone' | 'voiceGirlCut' | 'relay'
  | 'voiceShortTail' | 'faxFeed' | 'termBeep' | 'glassTap3' | 'chairScrape'
  | 'girlGlassAsk' | 'shenyanAnswerRoom' | 'shenyanAnswerPhone' | 'hostReboot' | 'dutyRing1'
export type Page = 'forum' | 'news' | 'missing' | 'broken' | 'qzone' | 'radio' | 'tianya' | 'parcel'
export type Face = 'boy' | 'girl' | 'cat' | 'flower' | 'sun' | 'dog' | 'moon' | 'duck' | 'star'
export type Presence = '在线' | '离开' | '离线' | '隐身'
export interface Point { x: number; y: number }
export interface Box extends Point { w: number; h: number }
export interface Pane extends Box { z: number; open: boolean; mini: boolean; max: boolean }
export interface Profile {
  id: string; nick: string; remark?: string; number: string; face: Face; signature: string
  status: Presence; ip: string; location: string
}
export interface QQGroup {
  name: string
  folded?: boolean
  /** Subtle eerie cue: display total buddy count higher than visible list */
  ghostCountOffset?: number
  friends: Profile[]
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
export interface ViewerDoc {
  kind: 'ticket-k314' | 'timetable-1999' | 'receipt-noodle' | 'luggage-1999' | 'box-key'
  title: string
  date?: string
  /** ticket-k314: reveal left "站台票" stub; showBackNote: show pencil note on back */
  revealEdge?: boolean
  showBackNote?: boolean
  /** timetable-1999: overlay 2004 recording loan slip aligned on the 3 punch holes */
  showLoanSlip?: boolean
  /** receipt-noodle: 1 = 代结 同行 2 人 (0148), 2 = 本桌 1 人 (0149) */
  variant?: 1 | 2
  /** luggage-1999: reveal carbon-copy zoom showing signature crossing both lines & today's pickup no */
  carbonZoom?: boolean
  /** box-key: reveal Seat-17 telegraph slip ("老陈，帮我留个座…沈砚") */
  showTelegraphSlip?: boolean
}
export interface ViewerMedia {
  name: string
  src?: string
  date?: string
  doc?: ViewerDoc
}
export interface StationPrintJob {
  id: string
  title: string
  owner: string
  status: string
  eerie?: boolean
}
export interface StationData {
  mode: 'ticket' | 'audio' | 'consign'
  title: string
  terminal: string
  operator: string
  initialQuery?: string
  /* ticket mode (EP17) */
  trainCode?: string
  trainStatus?: string
  countdown?: string
  checkedIn?: number
  escortCount?: number
  seatNote?: string
  seatDragged?: boolean
  printQueue?: StationPrintJob[]
  /* audio mode (EP18) */
  leftTrack?: string
  rightTrack?: string
  audioPlayhead?: number
  audioSlow?: boolean
  audioSelectionStart?: number
  audioSelectionEnd?: number
  audioHatchedSilence?: boolean
  audioCaption?: string
  audioSavedLabel?: string
  /* consign mode (EP20) */
  pickupNo?: string
  recipient?: string
  padDisconnected?: boolean
  personArrived?: boolean
  luggageArrived?: boolean
  consignNote?: string
  nodesLit?: number
  destNote?: string
}
export interface StationState extends StationData {
  query: string
  typing: boolean
}
export interface ExplorerState {
  folderId: string
  selectedId: string
  viewMode: 'thumbnails' | 'details'
  reopenCounts: Record<string, number>
  filesystem?: VirtualFileSystem
}
export interface ParcelRecord {
  date: string
  time: string
  location: string
  status: string
  eerie?: boolean
}
export interface ParcelData {
  siteTitle: string
  trackingNo: string
  itemNote: string
  sender: string
  shippedDate: string
  arrivedDate: string
  totalCount: number
  records: ParcelRecord[]
}
export interface DialupData {
  title?: string
  number: string
  user: string
  status: string
  connected?: boolean
  step?: number
}
export interface DialupState extends DialupData {
  connected: boolean
  step: number
}
export type PostOfficeMode = 'hyperterm' | 'dualear' | 'compare' | 'playback1999'
export type PostOfficeChannel = 'send' | 'recv' | null
export type PostOfficeSubMode = 'monitor' | 'trim' | 'receipt' | 'delivery' | 'loopback' | 'trial' | 'meters'
export type PostOfficeReceiptChoice = 'proxy' | 'self'
export type PostOfficeTrialRule = 'return' | 'reuse'
export type PostOfficeTrialScope = 'single' | 'all'
export type PostOfficeHostState = 'online' | 'restarting' | 'restored'
export interface PostOfficeFaxNotice {
  hospital: string
  dept: string
  ext: string
  deathTime: string
  family: string
  stamp?: string
}
export interface PostOfficeTrialRow {
  ext: string
  name: string
  defaultRule: string
}
export interface PostOfficeSavedFile {
  name: string
  duration: string
  tag: string
  active?: boolean
  kept?: boolean
}
export interface PostOfficeData {
  title?: string
  portLabel?: string
  mode?: PostOfficeMode
  liveYear?: string
  liveDate?: string
  liveOfficer?: string
  archiveYear?: string
  archiveDate?: string
  archiveOfficer?: string
  filePath?: string
  recordingId?: string
  channel?: PostOfficeChannel
  playhead?: number
  caption?: string
  callStatus?: string
  visibleNodes?: number
  nodesAligned?: boolean
  /* EP22 1999 playback1999 fields */
  subMode?: PostOfficeSubMode
  replayDate?: string
  replayTime?: string
  dutyOfficer?: string
  lineNote?: string
  lineBusy?: boolean
  maxSec?: number
  breathVisible?: boolean
  trimPoint?: number
  nudgedSteps?: number
  trimCut?: boolean
  rainGapMarked?: boolean
  padTo8s?: boolean
  savedFiles?: PostOfficeSavedFile[]
  receiptChoice?: PostOfficeReceiptChoice
  receiptSaved?: boolean
  girlQuote?: string
  deliveryStage?: 0 | 1 | 2 | 3
  /* EP23 night-duty loopback, fax, trial settings, and dual VU meters */
  loopEnabled?: boolean
  playCount?: number
  faxVisible?: boolean
  faxFeed?: number
  faxNotice?: PostOfficeFaxNotice
  trialRule?: PostOfficeTrialRule
  trialScope?: PostOfficeTrialScope
  trialHintVisible?: boolean
  trialSaved?: boolean
  trialAffectedRows?: number
  trialRows?: PostOfficeTrialRow[]
  fullLoadLed?: boolean
  hostState?: PostOfficeHostState
  micStatus?: string
  lineStatus?: string
  micLevel?: number
  lineLevel?: number
  hostLog?: string[]
}
export interface PostOfficeState {
  title: string
  portLabel: string
  mode: PostOfficeMode
  liveYear: string
  liveDate: string
  liveOfficer: string
  archiveYear: string
  archiveDate: string
  archiveOfficer: string
  filePath: string
  recordingId: string
  channel: PostOfficeChannel
  playhead: number
  caption: string
  callStatus: string
  visibleNodes: number
  nodesAligned: boolean
  subMode: PostOfficeSubMode
  replayDate: string
  replayTime: string
  dutyOfficer: string
  lineNote: string
  lineBusy: boolean
  maxSec: number
  breathVisible: boolean
  trimPoint: number
  nudgedSteps: number
  trimCut: boolean
  rainGapMarked: boolean
  padTo8s: boolean
  savedFiles: PostOfficeSavedFile[]
  receiptChoice: PostOfficeReceiptChoice
  receiptSaved: boolean
  girlQuote: string
  deliveryStage: 0 | 1 | 2 | 3
  loopEnabled: boolean
  playCount: number
  faxVisible: boolean
  faxFeed: number
  faxNotice: PostOfficeFaxNotice | null
  trialRule: PostOfficeTrialRule
  trialScope: PostOfficeTrialScope
  trialHintVisible: boolean
  trialSaved: boolean
  trialAffectedRows: number
  trialRows: PostOfficeTrialRow[]
  fullLoadLed: boolean
  hostState: PostOfficeHostState
  micStatus: string
  lineStatus: string
  micLevel: number
  lineLevel: number
  hostLog: string[]
}
export interface VoiceCallState {
  withLabel: string
  speakerOut: boolean
  connected: boolean
}
export interface AltDesktopConfig {
  wallpaper?: string
  wallpaperTint?: string
  machineBadge?: string
  startUser?: string
  showOicqTray?: boolean
  shortcuts: DesktopShortcut[]
}
export interface Props {
  me: Profile
  qqTitle?: string
  groups: QQGroup[]
  web: Partial<Record<Page, { title: string; url: string }>> & Record<'forum' | 'news' | 'missing' | 'broken' | 'qzone', { title: string; url: string }>
  forum: { bar: string; title: string; year?: string; posts: Post[] }
  news: { site: string; title: string; date: string; article: string[] }
  brokenText?: string
  qzone?: QzoneData
  radio?: RadioData
  tianya?: TianyaData
  parcel?: ParcelData
  his?: HisData
  station?: StationData
  dialup?: DialupData
  postoffice?: PostOfficeData
  altDesktop?: AltDesktopConfig
  desktopProfile?: DesktopProfile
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
  osTheme?: OsTheme
  notepadFile?: string; notepadText?: string; cmdText?: string
}
export type QQTab = 0 | 1 | 2
export interface State {
  aspect: Aspect; clock: string; friend: string; messages: ChatLine[]
  windows: Record<AppId, Pane>; top: number; dialogs: Dialog[]
  web: { page: Page; progress: number; scroll: number; history: Page[]; index: number }
  folded: boolean[]; qqTab: QQTab; unread: string; ip: boolean; draft: string; drafts: Record<string, string>; ime: IME | null
  oicqToast: ChatLine | null
  stageSub: string
  playing: boolean; stuck: boolean; shake: boolean; typing: boolean; start: boolean
  photo: Point & { zoom: number }; glitch: Glitch; revision: number
  notepad: { file: string; text: string; typing: boolean }
  cmd: { text: string; typing: boolean }
  lan: { hosts: LanHost[]; messages: LanMessage[] }
  mail: { items: MailItem[]; selectedId: string }
  radio: { listeners: number; live: boolean; micMuted: boolean; posts: RadioPost[] }
  his: { query: string; typing: boolean; records: HisRecord[]; selectedId: string }
  explorer: ExplorerState
  station: StationState
  dialup: DialupState
  postoffice: PostOfficeState
  osTheme: OsTheme
  voiceCall: VoiceCallState | null
  viewer: ViewerMedia | null
  tremor: number
  blackout: boolean; bsod: BSODState | null; titlecard: TitleCardState | null; hijacked: boolean
}
export type Ease = 'linear' | 'inOut' | 'out' | 'slow'
export type Speed = 1 | 2 | 4
export type KeyStep =
  | { spell: string; words: string[]; pick?: number; interval?: number; hold?: number; commit?: number }
  | { pause: number } | { erase: number } | { literal: string; interval?: number }
export type Action =
  | ['wait', number] | ['sound', Sound] | ['clock', string]
  | ['move', string, number, number?, number?]
  | ['hijack', string, number, number?, number?]
  | ['click', ('single' | 'double')?]
  | ['focus', string, number, number, Ease?] | ['reset', number?]
  | ['scroll', number, number] | ['navigate', Page, number]
  | ['open', AppId] | ['close', AppId] | ['chat', string]
  | ['alert', ChatLine] | ['message', ChatLine] | ['silentMessage', ChatLine] | ['oicqToast', ChatLine | null]
  | ['stageSub', string] | ['pointerFreeze', boolean] | ['ip', boolean] | ['shake', number]
  | ['type', KeyStep[], number?] | ['send'] | ['zoom', number, number, number, number]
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
  | ['tremor', number]
  | ['explorerFolder', string]
  | ['explorerSelect', string]
  | ['explorerView', 'thumbnails' | 'details']
  | ['viewerMedia', ViewerMedia | null]
  | ['stationQuery', string, number?]
  | ['stationUpdate', Partial<StationState>]
  | ['stationPlayhead', number, number]
  | ['osTheme', OsTheme]
  | ['voiceCall', VoiceCallState | null]
  | ['dialupUpdate', Partial<DialupState>]
  | ['postofficeUpdate', Partial<PostOfficeState>]
  | ['postofficePlayhead', number, number]
  | ['postofficeFax', number, number]
  | ['postofficeMeter', 'mic' | 'line', number, number]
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
