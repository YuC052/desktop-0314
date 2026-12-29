import type { AppId, Aspect, Box, Profile, Props, QQGroup } from '../engine/types'
import type { CharacterId } from '../profiles/characters'
import type { VirtualFileSystem } from './filesystem'
import type { DesktopShortcut } from './shortcuts'

export interface TypingHabit {
  /** Multiplier applied to keystroke interval (e.g. 0.9 crisp, 1.12 hesitant) */
  speedMultiplier: number
  imeName: string
  /** Baseline cursor hand jitter (0 = steady, 0.25 = slightly tense) */
  baseTremor?: number
}

export interface DesktopProfile {
  id: string
  ownerId?: CharacterId
  ownerLabel: string
  machineLabel: string
  year: string
  kind: 'personal' | 'public'
  wallpaper: string
  /** Optional fallback CSS background behind wallpaper */
  wallpaperTint?: string
  /** Start-menu user banner text */
  startUser: string
  /** Optional taskbar badge or tooltip identifying whose computer / workstation this is */
  machineBadge?: string
  me: Profile
  qqTitle: string
  groups: QQGroup[]
  shortcuts: DesktopShortcut[]
  filesystem: VirtualFileSystem
  typingHabit: TypingHabit
  /** Optional window layout overrides for wide/tall aspect */
  windowHints?: Partial<Record<Aspect, Partial<Record<AppId, Partial<Box>>>>>
}

/**
 * Merges a DesktopProfile cleanly onto base Props without disturbing legacy S1-S4 shows.
 */
export function applyDesktopProfile(
  base: Props,
  profile: DesktopProfile,
  overrides: Partial<Props> = {}
): Props {
  return {
    ...base,
    wallpaper: profile.wallpaper,
    me: profile.me,
    qqTitle: profile.qqTitle,
    groups: profile.groups,
    desktopProfile: profile,
    ...overrides
  }
}
