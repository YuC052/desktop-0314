import type { Face, Presence, Profile } from '../engine/types'

export type CharacterId =
  | 'linmo'
  | 'zhouyu'
  | 'xuyan'
  | 'suhe'
  | 'luchen'
  | 'guming'
  | 'chen'
  | 'shenyan'
  | 'shenning'

export interface CharacterIdentity {
  id: CharacterId
  realName: string
  qqNick: string
  qqNumber: string
  /** Natural Chinese QQ remark format, e.g. 周宇（听雨） */
  remark: string
  role: string
  face: Face
  defaultIp: string
  defaultLocation: string
}

/**
 * Unified character identity registry across Seasons 1-10.
 * Canon note: `guming` (顾明 / 寂寞沙洲冷, QQ 311558076) follows shipped Season 4 canon.
 */
export const CHARACTERS: Record<CharacterId, CharacterIdentity> = {
  linmo: {
    id: 'linmo',
    realName: '林默',
    qqNick: '风过无痕',
    qqNumber: '37561902',
    remark: '林默（风过无痕）',
    role: '星河网吧 17 号机失踪者（2006）',
    face: 'boy',
    defaultIp: '192.168.0.17',
    defaultLocation: '东河市 星河网吧 17号机'
  },
  zhouyu: {
    id: 'zhouyu',
    realName: '周宇',
    qqNick: '听雨',
    qqNumber: '402178691',
    remark: '周宇（听雨）',
    role: '林默好友，汽车站宿舍',
    face: 'cat',
    defaultIp: '218.76.41.19',
    defaultLocation: '东河市 汽车站宿舍'
  },
  xuyan: {
    id: 'xuyan',
    realName: '许言',
    qqNick: '零点自习室',
    qqNumber: '18403142',
    remark: '许言（零点自习室）',
    role: '苏禾高中同学，省城返乡调查',
    face: 'star',
    defaultIp: '219.140.82.14',
    defaultLocation: '东河市 东街招待所'
  },
  suhe: {
    id: 'suhe',
    realName: '苏禾',
    qqNick: '白鸽不回信',
    qqNumber: '20941703',
    remark: '苏禾（白鸽不回信）',
    role: '东河二中校园广播站成员（2004）',
    face: 'flower',
    defaultIp: '10.14.0.17',
    defaultLocation: '东河二中 三号微机室'
  },
  luchen: {
    id: 'luchen',
    realName: '陆沉',
    qqNick: '夜班DJ阿沉',
    qqNumber: '80314931',
    remark: '陆沉（夜班DJ阿沉）',
    role: 'FM 93.14 午夜电台主播（2008）',
    face: 'moon',
    defaultIp: '10.14.4.17',
    defaultLocation: '东河广电塔 演播室B'
  },
  guming: {
    id: 'guming',
    realName: '顾明',
    qqNick: '寂寞沙洲冷',
    qqNumber: '311558076',
    remark: '顾明（寂寞沙洲冷）',
    role: '市人民医院旧病案库夜班工作人员（已实装）',
    face: 'moon',
    defaultIp: '218.76.92.17',
    defaultLocation: '东河市 人民医院信息科'
  },
  chen: {
    id: 'chen',
    realName: '陈建国',
    qqNick: '陈老师',
    qqNumber: '10482917',
    remark: '陈老师（陈建国）',
    role: '东河二中原机房管理员',
    face: 'dog',
    defaultIp: '218.76.19.44',
    defaultLocation: '东河市 东街老邮电宿舍'
  },
  shenyan: {
    id: 'shenyan',
    realName: '沈砚',
    qqNick: '渡口值班员',
    qqNumber: '19990314',
    remark: '沈砚（渡口值班员）',
    role: '旧邮电局工程师，身份存疑',
    face: 'moon',
    defaultIp: '10.14.0.0',
    defaultLocation: '东河旧邮电局 三楼机房'
  },
  shenning: {
    id: 'shenning',
    realName: '沈宁',
    qqNick: '宁可走路',
    qqNumber: '27199903',
    remark: '宁可走路',
    role: '省城匿名投诉人（长途枢纽清账员）',
    face: 'girl',
    defaultIp: '219.140.17.99',
    defaultLocation: '省城 长途电信枢纽'
  }
}

export interface BuddyOverride {
  id?: string
  status?: Presence
  signature?: string
  remark?: string
  ip?: string
  location?: string
  nick?: string
  face?: Face
}

export function asProfile(charId: CharacterId, override: BuddyOverride = {}): Profile {
  const base = CHARACTERS[charId]
  return {
    id: override.id ?? charId,
    nick: override.nick ?? base.qqNick,
    remark: override.remark ?? base.remark,
    number: base.qqNumber,
    face: override.face ?? base.face,
    signature: override.signature ?? '',
    status: override.status ?? '离线',
    ip: override.ip ?? base.defaultIp,
    location: override.location ?? base.defaultLocation
  }
}

export function asSelfProfile(
  charId: CharacterId,
  override: Omit<BuddyOverride, 'id'> & { displayName?: string } = {}
): Profile {
  const base = CHARACTERS[charId]
  return {
    id: 'me',
    nick: override.nick ?? base.qqNick,
    remark: override.displayName ?? override.remark ?? base.remark,
    number: base.qqNumber,
    face: override.face ?? base.face,
    signature: override.signature ?? '',
    status: override.status ?? '在线',
    ip: override.ip ?? base.defaultIp,
    location: override.location ?? base.defaultLocation
  }
}
