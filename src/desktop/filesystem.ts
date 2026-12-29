import type { AppId, ViewerDoc } from '../engine/types'

export type FileIconKind =
  | 'folder'
  | 'photo'
  | 'doc'
  | 'txt'
  | 'wav'
  | 'xls'
  | 'lnk'
  | 'rar'
  | 'exe'

export interface VirtualFile {
  id: string
  name: string
  icon: FileIconKind
  typeLabel: string
  sizeKb: number
  modified: string
  /** Optional EXIF/capture timestamp shown in XP Explorer Details pane */
  captureDate?: string
  /** Optional subtle growth in KB each time its parent folder is reopened */
  growsKb?: number
  /** When true in thumbnail view, renders an eerie blank/missing preview frame */
  missingThumb?: boolean
  /** Highlight subtly in details or metadata without overt alarm */
  eerie?: boolean
  /** Optional note shown in the XP left details pane */
  note?: string
  /** Target action when opened */
  openFolderId?: string
  openApp?: AppId
  textContent?: string
  photoSrc?: string
  photoDate?: string
  viewerDoc?: ViewerDoc
}

export interface VirtualFolder {
  id: string
  name: string
  path: string
  viewMode: 'thumbnails' | 'details'
  subtitle?: string
  files: VirtualFile[]
}

export interface VirtualFileSystem {
  rootFolderId: string
  folders: Record<string, VirtualFolder>
}

export function cloneFileSystem(fs: VirtualFileSystem): VirtualFileSystem {
  const folders: Record<string, VirtualFolder> = {}
  for (const [k, folder] of Object.entries(fs.folders)) {
    folders[k] = {
      ...folder,
      files: folder.files.map(f => ({ ...f }))
    }
  }
  return { rootFolderId: fs.rootFolderId, folders }
}

export function formatFileSize(kb: number): string {
  if (kb <= 0) return ''
  if (kb >= 1024) return `${(kb / 1024).toFixed(2)} MB`
  return `${kb} KB`
}
