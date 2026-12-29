import type { DesktopProfile } from '../desktop/profiles'
import { asProfile, asSelfProfile } from './characters'

export type StationOperator = 'xuyan' | 'zhouyu'

/**
 * 东河老火车站公共电脑（2010 年票证室 / 调度室 / 失物招领 / 清退台）
 * 与个人电脑有鲜明区分：调度表、失物登记、职工通讯录、旧版票务系统、扫雷、打印机。
 * 隐蔽细节：值班表里有一行自 1999-03-14 起连续值夜班十一年从未换班。
 */
export function createStationPublicProfile(
  operator: StationOperator,
  roomLabel: string
): DesktopProfile {
  const isXuyan = operator === 'xuyan'
  const selfChar = isXuyan ? 'xuyan' : 'zhouyu'
  const peerChar = isXuyan ? 'zhouyu' : 'xuyan'
  const displaySelf = isXuyan ? '许言（零点自习室）' : '周宇（听雨）'

  return {
    id: `station-public-${operator}`,
    ownerId: selfChar,
    ownerLabel: `${displaySelf} · 使用东河老站公共机`,
    machineLabel: `东河老火车站 · ${roomLabel}`,
    year: '2010',
    kind: 'public',
    wallpaper: './images/wall-station.jpg',
    wallpaperTint: '#1b2b34',
    startUser: `东河老站 · ${roomLabel}（当前：${isXuyan ? '许言' : '周宇'}）`,
    machineBadge: `东河老站公共机 · ${roomLabel}`,
    me: asSelfProfile(selfChar, {
      displayName: displaySelf,
      signature: isXuyan ? '老站票证清退核查中（公共机临时登录）' : '最后一班车，留个座。',
      status: '在线',
      ip: '10.14.6.17',
      location: `东河老火车站 ${roomLabel}`
    }),
    qqTitle: '腾讯QQ 2010（临时登录）',
    groups: [
      {
        name: '调查联系',
        friends: [
          asProfile(peerChar, {
            id: peerChar,
            status: '在线',
            signature: isXuyan ? '最后一班车，留个座。' : '老站票证室清查 K314 票底'
          }),
          asProfile('chen', {
            id: 'chen',
            status: '在线',
            signature: '东街老邮电宿舍'
          }),
          asProfile('guming', {
            id: 'guming',
            status: '离开',
            signature: '市医院信息科夜班'
          }),
          asProfile('shenning', {
            id: 'shenning',
            status: '在线',
            remark: '宁可走路',
            signature: '不是一家人，别给我并一张单。'
          })
        ]
      },
      {
        name: '旧联系人（离线）',
        friends: [
          asProfile('linmo', { id: 'linmo', status: '离线', signature: '2006-08-17 03:14 离线' }),
          asProfile('suhe', { id: 'suhe', status: '离线', signature: '2004-11-14 03:14 离线' }),
          asProfile('luchen', { id: 'luchen', status: '离线', signature: '2008-10-18 03:14 离线' })
        ]
      }
    ],
    shortcuts: [
      { id: 'st-sys', domId: 'shortcut-station', label: '旧版票务系统', icon: 'station', isShortcut: true, col: 0, row: 0, app: 'station' },
      { id: 'st-sched', domId: 'shortcut-schedule', label: 'K314调度表.xls', icon: 'xls', col: 0, row: 1, app: 'notepad', notepadFile: 'K314调度表.xls', notepadText: '=== 东河老火车站 夜间值班与车次调度表 ===\n车次：K314（东河 03:14 开 → 省城 07:40 到） 状态：已停开\n----------------------------------------------\n夜班值守记录：\n1999-03-14  转报17席  沈砚（夜班）\n2004-11-14  转报17席  沈砚（夜班）\n2006-08-17  转报17席  沈砚（夜班）\n2008-10-18  转报17席  沈砚（夜班）\n2010-11-09  转报17席  沈砚（连续夜班：4258天）\n' },
      { id: 'st-lost', domId: 'shortcut-lostfound', label: '失物登记簿', icon: 'folder', col: 0, row: 2, app: 'explorer', folderId: 'st_lostfound' },
      { id: 'st-staff', domId: 'shortcut-notepad', label: '职工通讯录.txt', icon: 'notepad', col: 0, row: 3, app: 'notepad', notepadFile: '职工通讯录.txt', notepadText: '东河老站留守值班通讯录（2010搬迁前）\n站长室：内线 201\n票证室：内线 208（老孙，白班）\n行包清退台：内线 214\n旧电报转报17席：已划归旧邮电局（勿拨）\n' },
      { id: 'st-mine', label: '扫雷', icon: 'minesweeper', isShortcut: true, col: 0, row: 4, app: 'explorer', folderId: 'st_lostfound' },
      { id: 'st-print', label: '票据针式打印机', icon: 'print', isShortcut: true, col: 0, row: 5, app: 'station' },
      { id: 'st-mail', domId: 'shortcut-mail', label: '清退邮箱', icon: 'mail', isShortcut: true, col: 1, row: 0, app: 'mail' },
      { id: 'st-lan', domId: 'shortcut-lan', label: '飞鸽传书', icon: 'lan', isShortcut: true, col: 1, row: 1, app: 'lan' },
      { id: 'st-player', label: '酷狗试听', icon: 'player', isShortcut: true, col: 1, row: 2, app: 'player' },
      { id: 'st-qq', label: '腾讯QQ', icon: 'qq', isShortcut: true, col: 1, row: 3, app: 'qq' }
    ],
    filesystem: {
      rootFolderId: 'st_lostfound',
      folders: {
        st_lostfound: {
          id: 'st_lostfound',
          name: '失物登记簿',
          path: 'D:\\Station_Archive\\失物登记簿',
          viewMode: 'details',
          files: [
            { id: 'lf-1', name: '19990313_K314_时刻表原图.jpg', icon: 'photo', typeLabel: 'JPEG 图像', sizeKb: 684, modified: '2010-11-08 17:20', note: '右侧边缘有三枚装订圆孔' },
            { id: 'lf-2', name: '19990313_寄存卡_并件.jpg', icon: 'photo', typeLabel: 'JPEG 图像', sizeKb: 542, modified: '2010-11-09 16:45', note: '随车行李一 / 录音箱一' },
            { id: 'lf-3', name: '2010_退库清退台账.xls', icon: 'xls', typeLabel: 'Microsoft Excel 工作表', sizeKb: 112, modified: '2010-11-09 18:00' },
            { id: 'lf-4', name: '科室搬迁盒饭报销单.txt', icon: 'txt', typeLabel: '文本文档', sizeKb: 2, modified: '2010-11-07 12:35' }
          ]
        }
      }
    },
    typingHabit: {
      speedMultiplier: isXuyan ? 0.92 : 1.04,
      imeName: '智能 ABC　标准',
      baseTremor: 0
    }
  }
}

/**
 * 市人民医院旧病案库公共电脑模板（供后续回访医院场景复用）
 */
export function createHospitalPublicProfile(): DesktopProfile {
  return {
    id: 'hospital-public-2009',
    ownerId: 'guming',
    ownerLabel: '顾明（寂寞沙洲冷） · 医院公共检索机',
    machineLabel: '市人民医院旧病案库 · 16/17 号检索机',
    year: '2009',
    kind: 'public',
    wallpaper: './images/wall-s4.jpg',
    wallpaperTint: '#1a2736',
    startUser: '医院信息科（夜班：顾明）',
    machineBadge: '市医院公共机 · 信息科病案室',
    me: asSelfProfile('guming', {
      displayName: '顾明（寂寞沙洲冷）',
      signature: '市人民医院旧病案库 · 值夜班',
      status: '离开',
      ip: '10.14.5.17',
      location: '东河市 人民医院旧病案库'
    }),
    qqTitle: '腾讯QQ 2009',
    groups: [
      {
        name: '医院同事',
        friends: [
          {
            id: 'nurse_wang',
            nick: '王姐_病案室',
            remark: '王丽华（白班交接）',
            number: '30912844',
            face: 'girl',
            status: '离线',
            signature: '周五科室聚餐记得报名',
            ip: '10.14.5.12',
            location: '东河市 人民医院'
          }
        ]
      },
      {
        name: '调查联系',
        friends: [
          asProfile('zhouyu', { id: 'zhouyu', status: '在线', signature: '最后一班车，留个座。' }),
          asProfile('xuyan', { id: 'xuyan', status: '在线', signature: '核对 1999 病案号' })
        ]
      }
    ],
    shortcuts: [
      { id: 'hp-his', domId: 'shortcut-his', label: 'HIS 病案检索', icon: 'his', isShortcut: true, col: 0, row: 0, app: 'his' },
      { id: 'hp-duty', label: '值班表.xls', icon: 'xls', col: 0, row: 1, app: 'notepad', notepadFile: '值班表.xls', notepadText: '信息科夜班轮值表\n周一/周三/周五：顾明\n周二/周四：小李\n' },
      { id: 'hp-print', label: '病案打印机', icon: 'print', isShortcut: true, col: 0, row: 2, app: 'his' },
      { id: 'hp-med', label: '医保通知.doc', icon: 'doc', col: 0, row: 3, app: 'notepad', notepadFile: '医保通知.doc', notepadText: '关于 2009 年市医保结算接口升级的通知（3月20日前完成）\n' },
      { id: 'hp-dinner', label: '科室聚餐名单.txt', icon: 'notepad', col: 0, row: 4, app: 'notepad', notepadFile: '科室聚餐名单.txt', notepadText: '周五晚东街老饭店聚餐：王姐、老刘、小李、顾明（待确认）\n' },
      { id: 'hp-photos', label: '同事临时照片', icon: 'folder', col: 0, row: 5, app: 'explorer', folderId: 'hp_photos' }
    ],
    filesystem: {
      rootFolderId: 'hp_photos',
      folders: {
        hp_photos: {
          id: 'hp_photos',
          name: '同事临时照片',
          path: 'D:\\Public\\同事临时照片',
          viewMode: 'thumbnails',
          files: [
            { id: 'hpp-1', name: '体检科春游_01.jpg', icon: 'photo', typeLabel: 'JPEG 图像', sizeKb: 430, modified: '2009-03-04 15:20', photoSrc: './images/hospital.jpg', photoDate: '2009-03-04' }
          ]
        }
      }
    },
    typingHabit: {
      speedMultiplier: 1.0,
      imeName: '智能 ABC　标准',
      baseTremor: 0
    }
  }
}
