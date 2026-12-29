import { strokes } from './ime'
import { people } from './layout'
import type { Action, AppId, Page, Scene, Show, Sound } from './types'

export interface ValidationIssue {
  level: 'error' | 'warning'
  scene?: number
  action?: number
  message: string
}

const VALID_APPS = new Set<AppId>(['ie', 'qq', 'chat', 'player', 'viewer', 'notepad', 'cmd', 'lan', 'mail', 'his', 'explorer', 'station', 'dialup', 'postoffice'])
const VALID_PAGES = new Set<Page>(['forum', 'news', 'missing', 'broken', 'qzone', 'radio', 'tianya', 'parcel'])
const VALID_SOUNDS = new Set<Sound>([
  'qq', 'knock', 'key', 'click', 'double', 'error', 'noise', 'tape',
  'alarm', 'bsod', 'heartbeat', 'lan', 'radio', 'dialup', 'beeper', 'printer',
  'train', 'cart', 'ring3', 'disconnect',
  'lock', 'dialup163', 'voiceGirl', 'throatEn', 'hangup', 'ringback8s', 'throatSingle', 'fan',
  'operator1999', 'voiceGirlFull', 'busyTone', 'voiceGirlCut', 'relay',
  'voiceShortTail', 'faxFeed', 'termBeep', 'glassTap3', 'chairScrape',
  'girlGlassAsk', 'shenyanAnswerRoom', 'shenyanAnswerPhone', 'hostReboot', 'dutyRing1'
])

export function estimateActionMs(action: Action): number {
  switch (action[0]) {
    case 'wait':
    case 'shake':
      return Math.max(0, action[1])
    case 'move':
    case 'hijack':
    case 'scroll':
    case 'navigate':
      return Math.max(0, action[2])
    case 'click':
      return (action[1] === 'double' ? 2 : 1) * (64 + 65)
    case 'focus':
      return Math.max(0, action[3])
    case 'reset':
      return Math.max(0, action[1] ?? 970)
    case 'type': {
      let total = 0
      for (const s of strokes(action[1], action[2])) total += Math.max(0, s.wait)
      return total
    }
    case 'notepadType':
      return Array.from(action[1]).length * Math.max(20, action[2] ?? 95)
    case 'cmdType':
      return Array.from(action[1]).length * Math.max(20, action[2] ?? 68)
    case 'hisQuery':
      return Array.from(action[1]).length * Math.max(20, action[2] ?? 66)
    case 'stationQuery':
      return Array.from(action[1]).length * Math.max(20, action[2] ?? 66)
    case 'stationPlayhead':
    case 'postofficePlayhead':
    case 'postofficeFax':
      return Math.max(0, action[2])
    case 'postofficeMeter':
      return Math.max(0, action[3])
    case 'zoom':
      return Math.max(0, action[4])
    default:
      return 0
  }
}

export function estimateSceneMs(scene: Scene): number {
  let total = 0
  for (const action of scene.actions) total += estimateActionMs(action)
  return total
}

export function collectScriptSelectors(show: Show): string[] {
  const seen = new Set<string>()
  for (const scene of show.scenes) {
    for (const action of scene.actions) {
      if (action[0] === 'move' || action[0] === 'hijack' || action[0] === 'focus') seen.add(action[1])
    }
  }
  return [...seen]
}

export function validateShow(show: Show): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  const friendIds = new Set(people(show).map(p => p.id))
  const mailIds = new Set((show.assets.mail?.items ?? []).map(m => m.id))
  const hisIds = new Set((show.assets.his?.records ?? []).map(r => r.id))
  const folderIds = new Set(Object.keys(show.assets.desktopProfile?.filesystem.folders ?? {}))

  if (!show.scenes.length) {
    issues.push({ level: 'error', message: '剧本至少需要包含一个幕（Scene）' })
    return issues
  }
  if (!friendIds.has(show.initial.friend)) {
    issues.push({ level: 'error', message: `初始聊天对象不存在: ${show.initial.friend}` })
  }
  if (!VALID_PAGES.has(show.initial.page)) {
    issues.push({ level: 'error', message: `初始网页标识无效: ${show.initial.page}` })
  }
  for (const app of show.initial.windows) {
    if (!VALID_APPS.has(app)) issues.push({ level: 'error', message: `初始窗口标识无效: ${app}` })
  }

  for (let si = 0; si < show.scenes.length; si++) {
    const scene = show.scenes[si]
    if (scene.duration <= 0) {
      issues.push({ level: 'error', scene: si, message: `第 ${si + 1} 幕「${scene.title}」时长必须大于 0` })
    }
    let elapsed = 0
    for (let ai = 0; ai < scene.actions.length; ai++) {
      const a = scene.actions[ai]
      switch (a[0]) {
        case 'move':
        case 'hijack':
        case 'focus':
          if (!a[1] || !a[1].trim()) {
            issues.push({ level: 'error', scene: si, action: ai, message: `动作 ${a[0]} 缺少有效的 DOM 选择器` })
          }
          break
        case 'sound':
          if (!VALID_SOUNDS.has(a[1])) {
            issues.push({ level: 'error', scene: si, action: ai, message: `未知音效标识: ${a[1]}` })
          }
          break
        case 'open':
        case 'close':
          if (!VALID_APPS.has(a[1])) {
            issues.push({ level: 'error', scene: si, action: ai, message: `未知窗口标识: ${a[1]}` })
          }
          break
        case 'navigate':
          if (!VALID_PAGES.has(a[1])) {
            issues.push({ level: 'error', scene: si, action: ai, message: `未知网页标识: ${a[1]}` })
          }
          break
        case 'chat':
          if (!friendIds.has(a[1])) {
            issues.push({ level: 'error', scene: si, action: ai, message: `聊天对象不存在: ${a[1]}` })
          }
          break
        case 'alert':
        case 'message':
        case 'silentMessage':
          if (a[1].from !== 'me' && !friendIds.has(a[1].from)) {
            issues.push({ level: 'error', scene: si, action: ai, message: `消息发送方不存在: ${a[1].from}` })
          }
          break
        case 'oicqToast':
          if (a[1] && a[1].from !== 'me' && !friendIds.has(a[1].from)) {
            issues.push({ level: 'error', scene: si, action: ai, message: `弹窗消息发送方不存在: ${a[1].from}` })
          }
          break
        case 'mailReceive':
          mailIds.add(a[1].id)
          break
        case 'mailSelect':
          if (!mailIds.has(a[1])) {
            issues.push({ level: 'error', scene: si, action: ai, message: `邮件标识不存在: ${a[1]}` })
          }
          break
        case 'hisAdd':
          hisIds.add(a[1].id)
          break
        case 'hisSelect':
          if (!hisIds.has(a[1])) {
            issues.push({ level: 'error', scene: si, action: ai, message: `病案标识不存在: ${a[1]}` })
          }
          break
        case 'explorerFolder':
          if (folderIds.size > 0 && !folderIds.has(a[1])) {
            issues.push({ level: 'error', scene: si, action: ai, message: `资源管理器目录不存在: ${a[1]}` })
          }
          break
        case 'type':
          for (const step of a[1]) {
            if ('spell' in step && !step.words[step.pick ?? 0]) {
              issues.push({ level: 'error', scene: si, action: ai, message: `无效的输入法候选项: ${step.spell}` })
            }
          }
          break
      }
      try {
        elapsed += estimateActionMs(a)
      } catch (err) {
        issues.push({ level: 'error', scene: si, action: ai, message: err instanceof Error ? err.message : String(err) })
      }
    }
    if (elapsed > scene.duration) {
      issues.push({
        level: 'error',
        scene: si,
        message: `第 ${si + 1} 幕「${scene.title}」动作预计耗时 ${elapsed}ms，超出幕长 ${scene.duration}ms`
      })
    }
  }
  return issues
}
