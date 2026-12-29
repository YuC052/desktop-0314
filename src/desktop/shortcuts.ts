import type { AppId, Page } from '../engine/types'

export type DesktopIconId =
  | 'pc'
  | 'folder'
  | 'network'
  | 'trash'
  | 'trashFull'
  | 'ie'
  | 'qq'
  | 'player'
  | 'viewer'
  | 'notepad'
  | 'cmd'
  | 'lan'
  | 'mail'
  | 'his'
  | 'station'
  | 'doc'
  | 'xls'
  | 'wav'
  | 'rar'
  | 'editor'
  | 'minesweeper'
  | 'game'
  | 'print'
  | 'audio'
  | 'dialup'
  | 'postoffice'

export interface DesktopShortcut {
  id: string
  domId?: string
  label: string
  icon: DesktopIconId
  /** Optional shortcut arrow overlay */
  isShortcut?: boolean
  /** Grid column (0-based, left to right) & row (0-based, top to bottom) in 16:9; auto-flows in 9:16 */
  col?: number
  row?: number
  /** Slight pixel jitter to convey a lived-in messy desktop (e.g. Zhou Yu) */
  jitterX?: number
  jitterY?: number
  /** Tooltip / subtle metadata (e.g. modified date) */
  title?: string
  /** Launch target */
  app?: AppId
  page?: Page
  folderId?: string
  notepadFile?: string
  notepadText?: string
}
