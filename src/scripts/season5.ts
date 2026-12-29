import { applyDesktopProfile } from '../desktop/profiles'
import type { Props } from '../engine/types'
import { createStationPublicProfile, type StationOperator } from '../profiles/publicPcs'
import { createXuyanProfile } from '../profiles/xuyan'
import { createZhouyuProfile } from '../profiles/zhouyu'
import { archive } from './archive'

const stationBaseWeb: Props['web'] = {
  forum: { title: '东河贴吧 - 东河老火车站搬迁公告', url: 'http://tieba.baidu.com/f?kz=20101109' },
  news: { title: '东河日报 - 老火车站票证归档与托运清退通告', url: 'http://news.donghe.example/2010/1109/station.htm' },
  missing: { title: '无法显示网页', url: 'http://station.donghe.example/k314' },
  broken: { title: '404 Not Found', url: 'http://station.donghe.example/err' },
  qzone: { title: '周宇（听雨）的 QQ 空间', url: 'http://402178691.qzone.qq.com/' }
}

const stationBaseForum: Props['forum'] = {
  bar: '东河吧',
  year: '2010',
  title: '老火车站月底彻底停用，旧票证室和行包房这两天在清尾',
  posts: [
    {
      author: '站前修车老刘',
      date: '2010-11-08 21:14',
      text: '老站候车室灯都拆了一半了，就剩票证室和行包清退台还亮着。听说当年跑省城那趟夜车 K314 的底票也从仓库翻出来了。',
      photo: true
    },
    {
      author: '零点自习室',
      date: '2010-11-08 22:03',
      text: '请问行包房清退什么时候截止？我们想核对一张 1999 年 3 月 13 日的旧寄存单。'
    }
  ]
}

const stationBaseNews: Props['news'] = {
  site: '东河日报',
  title: '通告：东河老火车站历史票证与滞留行包清退工作将于本周结束',
  date: '2010年11月09日  08:30',
  article: [
    '本报讯　随着东河新站投入使用，位于老城西侧的东河老火车站将于本月底正式封存。票证室历年纸质底票与 1999 年以来滞留行包清退登记进入最后一周。',
    '站务科提醒：凡持旧寄存卡或联程并件存根者，请于每日营业时间内到清退台核验签收；历史已停开夜班车次（含原 K314 次东河—省城）仅作内部档案备查，不再对外售票。'
  ]
}

const stationTrack: Props['track'] = {
  name: 'K314 站台底带 (1999)',
  length: 196,
  lyrics: [
    [0, '东河站 · 站台广播底带 (1999.03.13)'],
    [5, '前往省城方向的 K314 次列车即将发车'],
    [11, '下车的旅客，请带好自己的随身物品'],
    [17, '（站台雨声 · 远处推车轱辘三短一长）'],
    [24, '……妈'],
    [32, '（广播停顿）'],
    [42, '请送站人员尽快离开站台'],
    [52, '⋯ ⋯']
  ]
}

function makeSeason5Base(): Props {
  return {
    ...archive,
    web: stationBaseWeb,
    forum: stationBaseForum,
    news: stationBaseNews,
    track: stationTrack,
    photo: {
      name: 'IMG_20101109_老站月台.JPG',
      src: './images/station-platform.jpg',
      date: '2010-11-09 03:09'
    },
    lan: {
      title: '飞鸽传书 IPMSG 2010（东河老站内网）',
      selfHost: 'STATION-06 (10.14.6.17)',
      hosts: [
        { id: 'st_ticket', host: 'STATION-TICKET', user: '票证室留守机', ip: '10.14.6.11', group: '东河老站', online: true },
        { id: 'st_disp', host: 'STATION-06', user: '调度与清退台', ip: '10.14.6.17', group: 'NODE-06', online: true }
      ],
      messages: []
    },
    mail: {
      clientTitle: 'Foxmail 6.5（站务清退邮箱）',
      account: 'qingtui@donghe-rail.example',
      folder: '收件箱',
      selectedId: 'st_notice',
      items: [
        {
          id: 'st_notice',
          from: '东河站站务科',
          fromAddr: 'office@donghe-rail.example',
          to: '清退台 <qingtui@donghe-rail.example>',
          subject: '搬迁前最后两箱 1999 票底已扫描入库',
          date: '2010-11-08 17:45',
          unread: false,
          body: [
            '票证室：最后一箱 1999 年 3 月票底与寄存卡已全部扫描完毕，放进了失物登记簿目录。',
            '值班表里旧邮电局转报 17 席的端口一直没拆，下班前别随便拔电源。'
          ]
        }
      ]
    },
    cmd: {
      initial: 'Microsoft Windows XP [版本 5.1.2600]\n(C) 版权所有 1985-2001 Microsoft Corp.\n\nD:\\Station_Archive>'
    },
    notepad: {
      file: '职工通讯录.txt',
      initial: '东河老站留守值班通讯录（2010搬迁前）\n站长室：内线 201\n票证室：内线 208\n行包清退台：内线 214\n'
    }
  }
}

export function buildStationPublicProps(
  operator: StationOperator,
  roomLabel: string,
  overrides: Partial<Props> = {}
): Props {
  const profile = createStationPublicProfile(operator, roomLabel)
  return applyDesktopProfile(makeSeason5Base(), profile, overrides)
}

export function buildXuyanPersonalProps(overrides: Partial<Props> = {}): Props {
  const profile = createXuyanProfile('2010')
  return applyDesktopProfile(makeSeason5Base(), profile, overrides)
}

export function buildZhouyuPersonalProps(overrides: Partial<Props> = {}): Props {
  const profile = createZhouyuProfile('2010')
  return applyDesktopProfile(makeSeason5Base(), profile, overrides)
}
