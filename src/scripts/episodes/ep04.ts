import type { Episode, Props, Show } from '../../engine/types'
import { archive } from '../archive'

const ep04Assets: Props = {
  ...archive,
  me: {
    ...archive.me,
    status: '离线',
    signature: '2006-08-17 03:14 离线'
  },
  groups: [
    {
      ...archive.groups[0],
      friends: archive.groups[0].friends.map(f =>
        f.id === 'rain'
          ? {
              ...f,
              status: '在线',
              signature: '你什么时候肯下机？',
              ip: '218.76.41.19',
              location: '东河市 汽车站宿舍（在家）'
            }
          : f
      )
    },
    ...archive.groups.slice(1)
  ],
  news: {
    site: '东河新闻网',
    title: '寻人启事（更正）：星河网吧失联青年实为林默',
    date: '2006年08月20日  03:12',
    article: [
      '本报讯　经东街派出所核实，8月17日凌晨在星河网吧 17 号机失联的青年并非此前网传的周宇，而是东河市青年林默，男，21岁，常用网名“风过无痕”（QQ：37561902）。',
      '据同班同学周宇（网名“听雨”）证实，当日凌晨 03:14 林默在 17 号机独自起身走向早已封闭的后门后再未出现。此后每晚凌晨三点，该机位都会在无人操作的情况下自动亮屏。',
      '警方与家属呼吁知情者及时联系。若在网络上见到“风过无痕”发帖或登录，请勿相信其仍在座位上。'
    ]
  },
  notepad: {
    file: '值班交接单.txt',
    initial:
      '=== 星河网吧 夜间值班交接单 ===\n08-17 03:14：17号机客人“风过无痕”未结账失踪。\n08-18 03:14：断电的 17 号机自动亮屏，在东河吧发帖。\n08-19 03:14：空座位鼠标自己在动，切勿靠近。\n'
  },
  cmd: {
    initial:
      'Microsoft Windows XP [版本 5.1.2600]\n(C) 版权所有 1985-2001 Microsoft Corp.\n\nC:\\Documents and Settings\\Seat17>'
  },
  track: {
    name: '末班车 - 夜间电台',
    length: 204,
    lyrics: [
      [0, '末班车　·　夜间电台'],
      [6, '穿过东街最后一盏灯'],
      [12, '17 号机的屏幕一直亮着'],
      [18, '没有人坐在椅子上'],
      [25, '那天推开后门的人'],
      [32, '原来一直都是你'],
      [40, '别再按关机键了'],
      [48, '03:14 不会天亮'],
      [55, '⋯ ⋯']
    ]
  }
}

export const ep04Show: Show = {
  assets: ep04Assets,
  initial: {
    clock: '03:12',
    date: '2006年8月20日 星期日',
    windows: ['player', 'qq', 'ie'],
    playing: true,
    friend: 'rain',
    page: 'news',
    messages: [],
    notepadFile: '值班交接单.txt',
    notepadText: ep04Assets.notepad!.initial,
    cmdText: ep04Assets.cmd!.initial
  },
  scenes: [
    {
      title: '更正的寻人启事',
      duration: 9500,
      actions: [
        ['titlecard', { date: '2006-08-20  03:12', title: '东河新闻网更正了寻人启事，这次写的是我的名字', subtitle: 'EP04 · 第一季终章' }],
        ['wait', 2050],
        ['sound', 'noise'],
        ['titlecard', null],
        ['wait', 280],
        ['move', '#ie .news h2', 640],
        ['focus', '#ie .news h2', 1.62, 760, 'slow'],
        ['wait', 860],
        ['scroll', 120, 920],
        ['sound', 'heartbeat'],
        ['wait', 1800],
        ['reset', 660]
      ]
    },
    {
      title: '网管交接单',
      duration: 10500,
      actions: [
        ['move', '#shortcut-notepad', 600],
        ['click', 'double'],
        ['open', 'notepad'],
        ['wait', 340],
        ['focus', '#notepad', 1.48, 700, 'out'],
        ['wait', 680],
        ['notepadType', '\n[08-20 03:13] 17号机又自己亮屏了。\n', 74],
        ['wait', 460],
        ['notepadType', '[08-20 03:13] 屏幕前明明空无一人，鼠标却在动。\n', 76],
        ['sound', 'heartbeat'],
        ['wait', 1450],
        ['reset', 660]
      ]
    },
    {
      title: '听雨的真相',
      duration: 10500,
      actions: [
        ['alert', { from: 'rain', time: '03:13', text: '别再看交接单了，看看你自己的头像。' }],
        ['wait', 640],
        ['move', '#tray-qq', 640],
        ['click'],
        ['chat', 'rain'],
        ['shake', 360],
        ['wait', 640],
        ['message', { from: 'rain', time: '03:13', text: '那天凌晨三点十四分，走向后门的人是你。' }],
        ['wait', 1600],
        ['message', { from: 'rain', time: '03:13', text: '我每天上线发消息，只是想叫醒你下机。' }],
        ['wait', 1700],
        ['focus', '#chat', 1.42, 720, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 1450],
        ['reset', 600]
      ]
    },
    {
      title: '拒绝关机',
      duration: 10500,
      actions: [
        ['open', 'cmd'],
        ['focus', '#cmd', 1.46, 700, 'out'],
        ['cmdType', 'shutdown -s -f -t 0\n', 58],
        ['wait', 340],
        ['sound', 'error'],
        ['cmdLine', '\n错误 (5): 拒绝访问。\n'],
        ['wait', 420],
        ['cmdLine', '原因: 用户 [风过无痕] 尚未离开 17 号机。\n\n'],
        ['wait', 600],
        ['glitch', 2],
        ['sound', 'noise'],
        ['wait', 360],
        ['glitch', 0],
        ['cmdType', '既然不想走，就永远留在这里吧。\n', 80],
        ['wait', 650],
        ['reset', 520],
        ['tape', true],
        ['av', {
          title: '瑞星杀毒软件 2006 - 账号异常',
          level: '记忆循环锁定 · 无法清除',
          threat: 'Memory.Loop.0314',
          file: 'C:\\Documents and Settings\\Seat17\\self.dat',
          detail: '清除失败：该异常驻留对象即当前登录用户。'
        }],
        ['wait', 1650]
      ]
    },
    {
      title: '最后一句留言',
      duration: 9500,
      actions: [
        ['open', 'chat'],
        ['move', '#draft', 520, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.84, 700],
        ['type', [
          { spell: 'wo', words: ['我', '握', '卧'] },
          { spell: 'xiang', words: ['想', '向', '像'] },
          { spell: 'hui', words: ['回', '会', '灰'] },
          { spell: 'jia', words: ['家', '加', '假'], hold: 300 },
          { pause: 440 },
          { erase: 4 },
          { pause: 240 },
          { spell: 'bie', words: ['别', '憋', '瘪'] },
          { spell: 'guan', words: ['关', '管', '观'] },
          { spell: 'ji', words: ['机', '记', '及'], hold: 260 }
        ]],
        ['hijack', '#send', 540],
        ['click'],
        ['send'],
        ['reset', 560],
        ['clock', '03:14'],
        ['sound', 'knock']
      ]
    },
    {
      title: '永远停在 03:14',
      duration: 9500,
      actions: [
        ['glitch', 3],
        ['error', 'Windows - 关机失败', '03:14 循环会话无法终止。'],
        ['wait', 460],
        ['error', '星河网吧计费系统', '17 号机已连续上机 72 小时，请勿离开座位。'],
        ['wait', 620],
        ['blackout', true],
        ['sound', 'noise'],
        ['glitch', 0],
        ['wait', 500],
        ['blackout', false],
        ['bsod', {
          code: '0x00000314 (0x20060817, 0x00000017, 0xDEAD0314, 0x00000000)',
          file: 'EXIT_DENIED_0314.SYS',
          lines: [
            '系统已恢复至 2006-08-17 03:14 初始快照。',
            '从第一集到第四集，你从来就没有离开过 17 号机。'
          ]
        }],
        ['wait', 2800],
        ['titlecard', {
          date: '2006-08-17  03:14',
          title: '从第一集开始，你从来就没有下过机。',
          subtitle: '第一季 完 · 你是从第几集猜到真相的？'
        }],
        ['wait', 2600]
      ]
    }
  ]
}

export const ep04: Episode = {
  id: 'ep04',
  code: 'EP04',
  season: 1,
  seasonTitle: '星河网吧',
  era: '2006',
  title: '寻人启事的真正名字',
  tagline: '第一季终章 · 灰头像反转 · 交接单 · 拒绝关机',
  aliases: ['s1e04'],
  show: ep04Show
}
