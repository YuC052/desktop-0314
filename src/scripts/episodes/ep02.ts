import type { Episode, Props, Show } from '../../engine/types'
import { archive } from '../archive'

const ep02Assets: Props = {
  ...archive,
  qzone: {
    owner: '听雨的深夜空间',
    subtitle: '天亮以前，不说再见。',
    mood: '耳机和上机卡忘在 17 号机了，明天去取。',
    entryTitle: '[置顶日志] 昨晚在星河 17 号机',
    entryDate: '2006-08-18 03:14',
    entryLines: [
      '半夜家里来电话催我回宿舍，网吧卡和白耳机都忘在 17 号机桌角了。',
      '老林说帮我续到天亮。奇怪的是，刚看上机记录，那台机子一直没下过线。'
    ],
    albumTitle: '星河网吧_凌晨监控快照 (1)',
    visitors: [
      { name: '蓝色の海', face: 'girl', time: '02:35', note: '广东省 深圳市' },
      { name: '寂寞沙洲冷', face: 'moon', time: '02:48', note: '东河市 电信' },
      { name: '你（本机）', face: 'cat', time: '03:14', note: '来自 17 号机', eerie: true }
    ],
    guestbook: [
      { author: '夏天的橘子', time: '2006-08-18 22:14', text: '东河新闻网怎么在找你？你不是回宿舍了吗，凌晨三点谁在登你空间……' },
      { author: '218.76.＊.＊', time: '2006-08-19 02:51', text: '别翻最近访客了，星河 17 号机昨天白天就断电封存了。' }
    ]
  },
  notepad: {
    file: '上机记录.txt',
    initial: '=== 星河网吧 机房日志 ===\n日期：2006-08-18\n开卡人：周宇（听雨）\n机位：XINGHE-17（已断电封存）\n备注：03:14 异常未登出\n'
  }
}

export const ep02Show: Show = {
  assets: ep02Assets,
  initial: {
    clock: '03:13',
    date: '2006年8月19日 星期六',
    windows: ['player', 'qq', 'ie'],
    playing: true,
    friend: 'rain',
    page: 'qzone',
    messages: [],
    notepadFile: '上机记录.txt',
    notepadText: ep02Assets.notepad!.initial
  },
  scenes: [
    {
      title: '访客记录',
      duration: 10000,
      actions: [
        ['titlecard', { date: '2006-08-19  02:58', title: '听雨的 QQ 空间，多了一条本机访客', subtitle: 'EP02 · 17 号机未登出记录' }],
        ['wait', 2000],
        ['sound', 'noise'],
        ['titlecard', null],
        ['wait', 380],
        ['move', '#qzone-entry', 680, 0.45, 0.3],
        ['wait', 650],
        ['move', '#visitor-eerie', 780, 0.55, 0.5],
        ['focus', '#visitor-eerie', 2.05, 860, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 1850],
        ['reset', 720]
      ]
    },
    {
      title: '留言与寻人',
      duration: 9500,
      actions: [
        ['wait', 420],
        ['scroll', 260, 820],
        ['wait', 2100],
        ['move', '#ie .ie-tools button[title="刷新"]', 580],
        ['navigate', 'news', 760],
        ['focus', '#ie .news h2', 1.56, 780, 'slow'],
        ['scroll', 90, 680],
        ['wait', 1600],
        ['reset', 620]
      ]
    },
    {
      title: '自己敲字的记事本',
      duration: 11000,
      actions: [
        ['move', '#shortcut-notepad', 620],
        ['click', 'double'],
        ['open', 'notepad'],
        ['wait', 460],
        ['blackout', true],
        ['sound', 'noise'],
        ['wait', 240],
        ['blackout', false],
        ['focus', '#notepad', 1.48, 700, 'out'],
        ['sound', 'heartbeat'],
        ['notepadType', '\n[03:14] 开卡的是周宇，可他半夜就走了。\n', 75],
        ['wait', 620],
        ['notepadType', '[03:14] 留到三点十四分的，是戴着耳机的人。\n', 75],
        ['wait', 1450],
        ['reset', 640]
      ]
    },
    {
      title: '后台进程',
      duration: 9000,
      actions: [
        ['glitch', 1],
        ['wait', 360],
        ['glitch', 0],
        ['av', {
          title: '瑞星杀毒软件 2006 - 实时监控',
          level: '异常驻留进程',
          threat: 'Session.Win32.Seat17.0314',
          file: 'C:\\WINDOWS\\system32\\xinghe17.exe',
          detail: '提示：检测到本机存在未注销的上机句柄。'
        }],
        ['focus', '.av-dialog:last-of-type', 1.52, 720, 'out'],
        ['wait', 1650],
        ['reset', 600],
        ['alert', { from: 'rain', time: '03:14', text: '你还在翻我的空间？' }],
        ['wait', 680],
        ['move', '#tray-qq', 740],
        ['click'],
        ['chat', 'rain'],
        ['shake', 360],
        ['wait', 1200]
      ]
    },
    {
      title: '改写的一句',
      duration: 11000,
      actions: [
        ['move', '#draft', 540, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.84, 720],
        ['type', [
          { literal: '你不是回家了吗？' },
          { pause: 650 },
          { erase: 8 },
          { pause: 350 },
          { spell: 'wo', words: ['我', '握', '卧'], hold: 240 },
          { spell: 'mei', words: ['没', '美', '每'], hold: 240 },
          { spell: 'zou', words: ['走', '奏', '邹'], hold: 260 }
        ]],
        ['move', '#send', 520],
        ['click'],
        ['send'],
        ['reset', 580],
        ['clock', '03:14'],
        ['sound', 'knock'],
        ['wait', 900]
      ]
    },
    {
      title: '无人状态',
      duration: 9500,
      actions: [
        ['message', { from: 'rain', time: '03:14', text: '那你把桌上的记事本看一眼吧。' }],
        ['wait', 1100],
        ['open', 'notepad'],
        ['focus', '#notepad', 1.52, 700, 'slow'],
        ['sound', 'heartbeat'],
        ['notepadType', '\n[03:14] 17号机当前状态：计费中　座位无人\n', 78],
        ['tape', true],
        ['wait', 1200],
        ['move', '#notepad .close', 880],
        ['wait', 1400]
      ]
    }
  ]
}

export const ep02: Episode = {
  id: 'ep02',
  code: 'EP02',
  season: 1,
  seasonTitle: '星河网吧',
  era: '2006',
  title: '深夜空间访客',
  tagline: 'QQ空间 · 留言疑点 · 自打字记事本 · 无人状态',
  aliases: ['s1e02'],
  show: ep02Show
}
