import { applyDesktopProfile, type DesktopProfile } from '../desktop/profiles'
import type { AltDesktopConfig, ParcelRecord, Props } from '../engine/types'
import { asProfile, asSelfProfile } from '../profiles/characters'
import { createXuyanProfile } from '../profiles/xuyan'
import { archive } from './archive'

/**
 * Generates exact 56 consecutive daily parcel delivery records from 2010-11-12 to 2011-01-06.
 * Ordered earliest (2010-11-12) at top -> latest (2011-01-06) at bottom so scrolling UP reveals 2010-11-12.
 */
export function generateParcelRecords56(): ParcelRecord[] {
  const start = Date.UTC(2010, 10, 12) // 2010-11-12
  const rows: ParcelRecord[] = []
  for (let i = 0; i < 56; i++) {
    const d = new Date(start + i * 86400_000)
    const yyyy = d.getUTCFullYear()
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0')
    const dd = String(d.getUTCDate()).padStart(2, '0')
    rows.push({
      date: `${yyyy}-${mm}-${dd}`,
      time: '03:14',
      location: '东河市旧邮电局投递班（转报三楼）',
      status: '收件人已代收',
      eerie: i === 0
    })
  }
  return rows
}

export const postofficeWin98Desktop: AltDesktopConfig = {
  wallpaperTint: '#5f676d',
  machineBadge: '旧邮电局三楼 · Win98 终端',
  startUser: '东河旧邮电局三楼 (Windows 98)',
  shortcuts: [
    { id: 'po-pc', label: '我的电脑', icon: 'pc', col: 0, row: 0, app: 'postoffice' },
    { id: 'po-net', label: '网上邻居', icon: 'network', col: 0, row: 1, app: 'postoffice' },
    { id: 'po-dialup', domId: 'shortcut-po-dialup', label: '163 拨号网络', icon: 'dialup', isShortcut: true, col: 0, row: 2, app: 'dialup' },
    { id: 'po-term', domId: 'shortcut-po-term', label: '超级终端', icon: 'postoffice', isShortcut: true, col: 0, row: 3, app: 'postoffice' },
    { id: 'po-archive', domId: 'shortcut-po-archive', label: '2006_未接转存', icon: 'folder', col: 0, row: 4, app: 'postoffice', title: 'D:\\2006_未接转存\\给家里.wav' },
    {
      id: 'po-log',
      domId: 'shortcut-po-log',
      label: '机房值班日志.txt',
      icon: 'notepad',
      col: 0,
      row: 5,
      app: 'notepad',
      notepadFile: '机房值班日志.txt',
      notepadText: '东河旧邮电局三楼 · 第17路转报席\n1999-03-13 值班员：沈砚\n2011-01-07 值班员：沈砚\n备注：给家里.wav 仅保留单通道监听，每次只能听一边。\n'
    }
  ]
}

export function buildEp21Assets(): Props {
  const xuyan2010 = createXuyanProfile('2010')
  const xuyan2011 = {
    ...xuyan2010,
    id: 'xuyan-2011',
    year: '2011',
    qqTitle: '腾讯QQ 2011',
    machineBadge: '许言的笔记本 · 编号归档'
  }
  const base: Props = {
    ...archive,
    web: {
      forum: { title: '东河贴吧 - 旧邮电局三楼停办公告', url: 'http://tieba.baidu.com/f?kz=20110107' },
      news: { title: '东河日报 - 旧邮电大楼搬迁与机房断电通告', url: 'http://news.donghe.example/2011/0107/post.htm' },
      missing: { title: '无法显示网页', url: 'http://ems.china-post.example/404' },
      broken: { title: '404 Not Found', url: 'http://ems.china-post.example/err' },
      qzone: { title: '周宇（听雨）的 QQ 空间', url: 'http://402178691.qzone.qq.com/' },
      parcel: { title: '中国邮政 · 国内给据邮件跟踪查询', url: 'http://intmail.183.com.cn/item/trace/XA199903142010' }
    },
    parcel: {
      siteTitle: '中国邮政 · 国内给据邮件跟踪查询',
      trackingNo: 'XA 1999 0314 2010',
      itemNote: '邮电三楼',
      sender: '陈建国（东河老邮电宿舍）',
      shippedDate: '2010-11-12',
      arrivedDate: '2011-01-07',
      totalCount: 56,
      records: generateParcelRecords56()
    },
    dialup: {
      title: '163 拨号网络 - 东河旧邮电局三楼',
      number: '163（东河邮电专线 · 17席）',
      user: 'postoffice17',
      status: '准备拨号 163...',
      connected: false,
      step: 0
    },
    postoffice: {
      title: '超级终端 - 东河旧邮电局三楼第17路转报席',
      portLabel: 'COM1 · 9600-8-N-1 · NODE-01',
      mode: 'hyperterm',
      liveYear: '2011',
      liveDate: '2011-01-07',
      liveOfficer: '沈砚',
      archiveYear: '1999',
      archiveDate: '1999-03-13',
      archiveOfficer: '沈砚',
      filePath: 'D:\\2006_未接转存\\给家里.wav',
      recordingId: 'REC-19990313-0314-17',
      channel: null,
      playhead: 0,
      caption: '',
      callStatus: '未接',
      visibleNodes: 0,
      nodesAligned: false
    },
    altDesktop: postofficeWin98Desktop,
    notepad: {
      file: '机房值班日志.txt',
      initial: '东河旧邮电局三楼 · 第17路转报席\n1999-03-13 值班员：沈砚\n2011-01-07 值班员：沈砚\n'
    }
  }
  return applyDesktopProfile(base, xuyan2011)
}

export const postoffice1999ReplayDesktop: AltDesktopConfig = {
  wallpaperTint: '#5b666d',
  machineBadge: '第 17 路转报席 · 1999 回放',
  startUser: '东河旧邮电局三楼 (Windows 98)',
  showOicqTray: true,
  shortcuts: [
    { id: 'po99-pc', label: '我的电脑', icon: 'pc', col: 0, row: 0, app: 'postoffice' },
    { id: 'po99-term', domId: 'shortcut-po99-term', label: '第 17 路转报席', icon: 'postoffice', isShortcut: true, col: 0, row: 1, app: 'postoffice' },
    { id: 'po99-rec', domId: 'shortcut-po99-rec', label: '1999_转报录音', icon: 'folder', col: 0, row: 2, app: 'postoffice', title: 'D:\\1999_转报录音\\' },
    { id: 'po99-oicq', domId: 'shortcut-po99-oicq', label: 'OICQ 99b', icon: 'qq', isShortcut: true, col: 0, row: 3, app: 'qq' },
    { id: 'po99-dialup', label: '163 拨号网络', icon: 'dialup', isShortcut: true, col: 0, row: 4, app: 'dialup' },
    {
      id: 'po99-log',
      label: '值班交接簿.txt',
      icon: 'notepad',
      col: 0,
      row: 5,
      app: 'notepad',
      notepadFile: '值班交接簿.txt',
      notepadText: '东河旧邮电局三楼 · 第 17 路转报席\n1999-03-13 07:43 当班值班员：沈砚（渡口值班员）\n录音编号：REC-19990313-0314-17\n'
    }
  ]
}

export function buildEp22Assets(): Props {
  const me = asSelfProfile('shenyan', {
    displayName: '沈砚（渡口值班员）',
    status: '在线',
    signature: '东河旧邮电局三楼 · 第 17 路转报席'
  })
  const chen = asProfile('chen', {
    status: '在线',
    remark: '陈老师（陈建国）',
    signature: '东河二中微机室 · 163 拨号在线'
  })
  const replayProfile: DesktopProfile = {
    id: 'postoffice-1999-replay',
    ownerId: 'shenyan',
    ownerLabel: '沈砚（渡口值班员）',
    kind: 'public',
    year: '1999',
    machineLabel: '东河旧邮电局三楼 · 第 17 路转报席（1999 当班记录回放）',
    machineBadge: '第 17 路转报席 · 1999 回放',
    startUser: '东河旧邮电局三楼 (Windows 98)',
    wallpaper: archive.wallpaper,
    wallpaperTint: '#5b666d',
    qqTitle: 'OICQ 99b',
    me,
    groups: [{ name: '邮电与老同事', friends: [chen] }],
    shortcuts: postoffice1999ReplayDesktop.shortcuts,
    filesystem: {
      rootFolderId: 'rec_1999',
      folders: {
        rec_1999: {
          id: 'rec_1999',
          name: '1999_转报录音',
          path: 'D:\\1999_转报录音',
          viewMode: 'details',
          files: [
            {
              id: 'rec-full',
              name: '宁宁原话.wav',
              icon: 'wav',
              typeLabel: '波形声音',
              sizeKb: 168,
              modified: '1999-03-13 07:43',
              note: '完整长版原话（00:10.5，含吸气声与后半句）'
            }
          ]
        }
      }
    },
    typingHabit: { speedMultiplier: 0.72, imeName: '智能 ABC', baseTremor: 0 },
    windowHints: {
      classic: {
        postoffice: { x: 98, y: 18, w: 902, h: 698 },
        chat: { x: 374, y: 212, w: 616, h: 466 }
      },
      wide: {
        postoffice: { x: 98, y: 14, w: 1020, h: 590 },
        chat: { x: 486, y: 122, w: 618, h: 452 }
      },
      tall: {
        postoffice: { x: 12, y: 112, w: 624, h: 778 },
        chat: { x: 24, y: 460, w: 600, h: 468 }
      }
    }
  }
  const base: Props = {
    ...archive,
    qqTitle: 'OICQ 99b',
    altDesktop: postoffice1999ReplayDesktop,
    postoffice: {
      title: '第 17 路转报席 - 东河旧邮电局三楼（当班记录回放）',
      portLabel: 'COM1 · 1999-03-13 · NODE-01',
      mode: 'playback1999',
      subMode: 'monitor',
      recordingId: 'REC-19990313-0314-17',
      replayDate: '1999年3月13日',
      replayTime: '07:43',
      dutyOfficer: '沈砚（渡口值班员）',
      lineNote: '省城长途转接台 → 第 17 路转报席',
      lineBusy: false,
      maxSec: 12,
      playhead: 0,
      breathVisible: false,
      trimPoint: 10.5,
      nudgedSteps: 0,
      trimCut: false,
      rainGapMarked: false,
      padTo8s: false,
      savedFiles: [
        { name: '宁宁原话.wav', duration: '00:10.5', tag: '完整长版（保留）', kept: true }
      ],
      receiptChoice: 'proxy',
      receiptSaved: false,
      girlQuote: '先别告诉他我在哪儿',
      deliveryStage: 0,
      callStatus: '当班记录回放',
      caption: '载入当班记录：REC-19990313-0314-17（1999-03-13 07:43）'
    },
    notepad: {
      file: '值班交接簿.txt',
      initial: '东河旧邮电局三楼 · 第 17 路转报席\n1999-03-13 07:43 值班员：沈砚（渡口值班员）\n'
    }
  }
  return applyDesktopProfile(base, replayProfile)
}

export function buildEp23Assets(): Props {
  const me = asSelfProfile('shenyan', {
    displayName: '沈砚（渡口值班员）',
    status: '在线',
    signature: '东河旧邮电局三楼 · 第 17 路转报席'
  })
  const chen = asProfile('chen', {
    status: '在线',
    remark: '陈老师（陈建国）',
    signature: '东河二中微机室 · 163 拨号在线'
  })
  const shenning = asProfile('shenning', {
    status: '离线',
    remark: '宁宁（女儿）',
    signature: '省城 · 离线留言'
  })
  const nightProfile: DesktopProfile = {
    id: 'postoffice-1999-nightwatch',
    ownerId: 'shenyan',
    ownerLabel: '沈砚（渡口值班员）',
    kind: 'public',
    year: '1999',
    machineLabel: '东河旧邮电局三楼 · 第 17 路转报席（1999-03-14 值夜）',
    machineBadge: '第 17 路转报席 · 1999 值夜',
    startUser: '东河旧邮电局三楼 (Windows 98)',
    wallpaper: archive.wallpaper,
    wallpaperTint: '#5b666d',
    qqTitle: 'OICQ 99b',
    me,
    groups: [
      { name: '家人与值班联系', friends: [chen, shenning] }
    ],
    shortcuts: postoffice1999ReplayDesktop.shortcuts,
    filesystem: {
      rootFolderId: 'rec_1999',
      folders: {
        rec_1999: {
          id: 'rec_1999',
          name: '1999_转报录音',
          path: 'D:\\1999_转报录音',
          viewMode: 'details',
          files: [
            {
              id: 'rec-cut',
              name: '给家里.wav',
              icon: 'wav',
              typeLabel: '波形声音',
              sizeKb: 128,
              modified: '1999-03-13 07:45',
              note: '截断补齐短版（00:08.0）'
            },
            {
              id: 'rec-full',
              name: '宁宁原话.wav',
              icon: 'wav',
              typeLabel: '波形声音',
              sizeKb: 168,
              modified: '1999-03-13 07:43',
              note: '完整长版原话（00:10.5）'
            }
          ]
        }
      }
    },
    typingHabit: { speedMultiplier: 0.72, imeName: '智能 ABC', baseTremor: 0 },
    windowHints: {
      classic: {
        postoffice: { x: 98, y: 16, w: 806, h: 604 },
        qq: { x: 758, y: 36, w: 248, h: 468 },
        chat: { x: 248, y: 146, w: 626, h: 468 }
      },
      wide: {
        postoffice: { x: 96, y: 12, w: 760, h: 552 },
        qq: { x: 882, y: 26, w: 252, h: 456 },
        chat: { x: 242, y: 112, w: 604, h: 446 }
      },
      tall: {
        postoffice: { x: 12, y: 112, w: 624, h: 546 },
        qq: { x: 376, y: 668, w: 252, h: 432 },
        chat: { x: 18, y: 716, w: 612, h: 396 }
      }
    }
  }
  const base: Props = {
    ...archive,
    qqTitle: 'OICQ 99b',
    altDesktop: postoffice1999ReplayDesktop,
    postoffice: {
      title: '第 17 路转报席 - 东河旧邮电局三楼（当班记录回放）',
      portLabel: 'COM1 · 1999-03-14 · NODE-01',
      mode: 'playback1999',
      subMode: 'delivery',
      recordingId: 'REC-19990313-0314-17',
      replayDate: '1999年3月14日',
      replayTime: '03:14',
      dutyOfficer: '沈砚（渡口值班员）',
      lineNote: '市医院 内科病房分机（0714-314017）',
      lineBusy: false,
      maxSec: 8,
      playhead: 8,
      deliveryStage: 3,
      callStatus: '完整播放 41 次',
      loopEnabled: true,
      playCount: 41,
      faxVisible: false,
      faxFeed: 0,
      faxNotice: {
        hospital: '东河市人民医院',
        dept: '内科病区通知单',
        ext: '0714-314017',
        deathTime: '1999-03-13 06:47',
        family: '沈砚',
        stamp: '市医院内科值班室 · 传真件'
      },
      trialRule: 'return',
      trialScope: 'single',
      trialHintVisible: false,
      trialSaved: false,
      trialAffectedRows: 1,
      trialRows: [
        { ext: '0714-314017', name: '市医院内科病房分机', defaultRule: '退给来话人' },
        { ext: '0714-204017', name: '东河二中实验楼分机', defaultRule: '退给来话人' },
        { ext: '0714-306017', name: '东河老火车站值班室', defaultRule: '退给来话人' },
        { ext: '0714-308017', name: '东河广电台夜间热线', defaultRule: '退给来话人' },
        { ext: '0714-309017', name: '东街公用电话亭 17', defaultRule: '退给来话人' }
      ],
      fullLoadLed: false,
      hostState: 'online',
      micStatus: '未接入',
      lineStatus: '待机',
      micLevel: 0,
      lineLevel: 0,
      hostLog: []
    },
    notepad: {
      file: '值班交接簿.txt',
      initial: '东河旧邮电局三楼 · 第 17 路转报席\n1999-03-14 值夜：沈砚（渡口值班员）\n录音编号：REC-19990313-0314-17\n'
    }
  }
  return applyDesktopProfile(base, nightProfile)
}
