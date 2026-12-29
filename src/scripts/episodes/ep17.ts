import type { Episode, Show } from '../../engine/types'
import { buildStationPublicProps } from '../season5'

/**
 * 第五季 EP17（S05E01）· 《留个座》
 * 视角：许言（零点自习室）使用东河老火车站票证室公共电脑
 * 对应《代收人》EP17：找一趟车 → 旧车次（三圆孔） → 褪色红票 → 17号空座与送站人 → 站台票撕口 → 第二张送站票排印
 */
const ep17Assets = buildStationPublicProps('xuyan', '票证室', {
  station: {
    mode: 'ticket',
    title: '东河老站票证检索系统 v1.9',
    terminal: 'STATION-TICKET (10.14.6.17)',
    operator: '许言（临时查档）',
    initialQuery: '',
    trainCode: 'K314',
    trainStatus: '已停开',
    countdown: '00:05:14',
    checkedIn: 142,
    escortCount: 1,
    seatNote: '',
    seatDragged: false,
    printQueue: []
  }
})

export const ep17Show: Show = {
  assets: ep17Assets,
  initial: {
    clock: '03:09',
    date: '2010年11月09日 星期二',
    windows: ['player', 'qq'],
    playing: true,
    friend: 'zhouyu',
    page: 'news',
    messages: []
  },
  scenes: [
    {
      title: '找一趟车',
      duration: 8500,
      actions: [
        ['wait', 900],
        ['move', '#shortcut-station', 620],
        ['click', 'double'],
        ['open', 'station'],
        ['focus', '#station', 1.32, 620, 'out'],
        ['stationQuery', 'K314', 85],
        ['sound', 'train'],
        ['stationUpdate', { countdown: '00:04:58' }],
        ['wait', 1750],
        ['reset', 520]
      ]
    },
    {
      title: '旧车次',
      duration: 10000,
      actions: [
        ['move', '#station-view-timetable', 580],
        ['click'],
        ['viewerMedia', {
          name: '19990313_K314_时刻表原图.jpg',
          date: '1999-03-13',
          doc: { kind: 'timetable-1999', title: '1999.03.13 时刻表原图' }
        }],
        ['open', 'viewer'],
        ['focus', '#photo-image', 1.44, 680, 'slow'],
        ['wait', 1800],
        ['play', false],
        ['sound', 'train'],
        ['wait', 2800],
        ['reset', 580]
      ]
    },
    {
      title: '一张票',
      duration: 10000,
      actions: [
        ['alert', { from: 'zhouyu', time: '03:11', text: '陈老师说他那天也进了站，你帮我翻翻他的座位底票。' }],
        ['clock', '03:11'],
        ['wait', 560],
        ['move', '#tray-qq', 540],
        ['click'],
        ['chat', 'zhouyu'],
        ['wait', 1200],
        ['viewerMedia', {
          name: 'K314_褪色红票_正反扫描.jpg',
          date: '1999-03-13 03:14',
          doc: { kind: 'ticket-k314', title: 'K314 褪色红票', revealEdge: false, showBackNote: true }
        }],
        ['open', 'viewer'],
        ['focus', '#photo-image', 1.48, 720, 'slow'],
        ['wait', 3100],
        ['reset', 540]
      ]
    },
    {
      title: '选座',
      duration: 11000,
      actions: [
        ['open', 'station'],
        ['focus', '#station-seats', 1.56, 680, 'out'],
        ['stationUpdate', { seatNote: '17号座（查核陈建国）', countdown: '00:02:14' }],
        ['wait', 1350],
        ['move', '#seat-17', 580],
        ['wait', 820],
        ['move', '#station-seat-note', 640],
        ['stationUpdate', { seatNote: '已移入送站人：17号（车厢无入座记录）', seatDragged: true }],
        ['sound', 'heartbeat'],
        ['focus', '#station', 1.34, 640, 'slow'],
        ['wait', 2900],
        ['reset', 540]
      ]
    },
    {
      title: '撕口',
      duration: 10500,
      actions: [
        ['open', 'viewer'],
        ['move', '#photo-image', 560, 0.25, 0.5],
        ['click'],
        ['viewerMedia', {
          name: 'K314_褪色红票_左缘展开.jpg',
          date: '1999-03-13 03:14',
          doc: { kind: 'ticket-k314', title: 'K314 站台票', revealEdge: true, showBackNote: true }
        }],
        ['focus', '#photo-image', 1.52, 740, 'slow'],
        ['sound', 'train'],
        ['wait', 2600],
        ['reset', 520],
        ['open', 'qq'],
        ['focus', '#friend-zhouyu', 1.88, 680, 'slow'],
        ['wait', 2100],
        ['reset', 520]
      ]
    },
    {
      title: '有去无回',
      duration: 10000,
      actions: [
        ['open', 'station'],
        ['clock', '03:14'],
        ['sound', 'printer'],
        ['stationUpdate', {
          countdown: '00:00:00',
          checkedIn: 142,
          escortCount: 2,
          printQueue: [
            { id: 'PT-1999-01', title: '站台票（东河站）', owner: '陈建国', status: '已出票' },
            { id: 'PT-2010-02', title: '站台票（东河站）', owner: '周宇', status: '正在排印…', eerie: true }
          ]
        }],
        ['focus', '#station-print-queue', 1.52, 740, 'slow'],
        ['wait', 2100],
        ['alert', { from: 'chen', time: '03:14', text: '周宇，你来送谁？' }],
        ['wait', 620],
        ['move', '#tray-qq', 520],
        ['click'],
        ['chat', 'chen'],
        ['focus', '#chat', 1.22, 680, 'slow'],
        ['wait', 2600]
      ]
    }
  ]
}

export const ep17: Episode = {
  id: 'ep17',
  code: 'EP17',
  season: 5,
  seasonTitle: '东河老火车站',
  era: '2010',
  title: '留个座',
  tagline: '老站票证室公共机 · K314 停开倒计时 · 17号空座与站台票 · 送站人数 1→2',
  aliases: ['s5e01'],
  show: ep17Show
}
