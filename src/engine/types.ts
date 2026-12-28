export type AppId = 'ie' | 'qq' | 'chat' | 'player' | 'viewer'
export type Aspect = 'wide' | 'tall'
export type Glitch = 0 | 1 | 2 | 3
export type Sound = 'qq' | 'knock' | 'key' | 'click' | 'double' | 'error' | 'noise' | 'tape'
export type Page = 'forum' | 'news' | 'missing' | 'broken'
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
export interface Props {
  me: Profile
  groups: { name: string; folded?: boolean; friends: Profile[] }[]
  web: Record<Page, { title: string; url: string }>
  forum: { bar: string; title: string; posts: Post[] }
  news: { site: string; title: string; date: string; article: string[] }
  track: { name: string; length: number; lyrics: [number,string][] }
  photo: { name: string; src: string; date: string }
  wallpaper: string
}
export interface IME { pinyin: string; words: string[]; selected: number }
export interface Dialog extends Point { id: number; title: string; text: string; z: number }
export interface Initial {
  clock: string; date: string; friend: string; page: Page; windows: AppId[]
  messages: ChatLine[]; playing: boolean
}
export type QQTab = 0 | 1 | 2
export interface State {
  aspect: Aspect; clock: string; friend: string; messages: ChatLine[]
  windows: Record<AppId, Pane>; top: number; dialogs: Dialog[]
  web: { page: Page; progress: number; scroll: number; history: Page[]; index: number }
  folded: boolean[]; qqTab: QQTab; unread: string; ip: boolean; draft: string; ime: IME | null
  playing: boolean; stuck: boolean; shake: boolean; typing: boolean; start: boolean
  photo: Point & { zoom: number }; glitch: Glitch; revision: number
}
export type Ease = 'linear' | 'inOut' | 'out' | 'slow'
export type Speed = 1 | 2 | 4
export type KeyStep =
  | {spell: string; words: string[]; pick?: number; interval?: number; hold?: number}
  | {pause: number} | {erase: number} | {literal: string}
export type Action =
  | ['wait', number] | ['sound', Sound] | ['clock', string]
  | ['move', string, number, number?, number?] | ['click', ('single' | 'double')?]
  | ['focus', string, number, number, Ease?] | ['reset', number?]
  | ['scroll', number, number] | ['navigate', Page, number]
  | ['open', AppId] | ['close', AppId] | ['chat', string]
  | ['alert', ChatLine] | ['message', ChatLine] | ['ip', boolean] | ['shake', number]
  | ['type', KeyStep[]] | ['send'] | ['zoom', number, number, number, number]
  | ['tape', boolean] | ['play', boolean] | ['glitch', Glitch] | ['error', string, string]
export interface Scene { title: string; duration: number; actions: Action[] }
export interface Show { assets: Props; initial: Initial; scenes: Scene[] }
export interface Snapshot {
  scene: number; time: number; running: boolean; speed: Speed; done: boolean; fault: string
}
