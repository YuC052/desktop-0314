import { applyDesktopProfile } from '../desktop/profiles'
import type { AltDesktopConfig, ParcelRecord, Props } from '../engine/types'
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
