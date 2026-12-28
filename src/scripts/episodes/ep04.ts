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
              signature: '卡挂失了，耳机不用还了，早点回家。',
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
      '本报讯　经东街派出所核实，8月17日凌晨在星河网吧 17 号机失联的青年并非此前按开卡信息误报的周宇，而是东河市青年林默，男，21岁，常用网名“风过无痕”（QQ：37561902）。',
      '据同班同学周宇（网名“听雨”）证实，当晚自己提前回宿舍，将上机卡与白色耳机留于 17 号机。凌晨 03:14，林默独自起身走向已封闭的后门后再未现身。',
      '警方与家属呼吁知情者及时联系。目前 17 号机虽已断电，但每晚凌晨三点仍有异常亮屏记录。'
    ]
  },
  notepad: {
    file: '值班交接单.txt',
    initial:
      '=== 星河网吧 夜间值班交接单 ===\n08-17 03:14：17号机客人“风过无痕”未结账失踪，桌角留有一副白耳机。\n08-18 03:14：17号机无人就座，屏幕自动亮起。\n08-19 03:14：空座鼠标自行移动，切勿靠近。\n'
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
      [18, '桌角耳机还卷着线'],
      [25, '椅子上早已经没人'],
      [32, '那天推开后门的人'],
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
        ['titlecard', { date: '2006-08-20  03:12', title: '东河新闻网发了一则更正启事', subtitle: 'EP04 · 17 号机' }],
        ['wait', 1900],
        ['sound', 'noise'],
        ['titlecard', null],
        ['wait', 280],
        ['move', '#ie .news h2', 620],
        ['focus', '#ie .news h2', 1.62, 740, 'slow'],
        ['wait', 820],
        ['scroll', 120, 920],
        ['sound', 'heartbeat'],
        ['wait', 1850],
        ['reset', 620]
      ]
    },
    {
      title: '空座交接单',
      duration: 10000,
      actions: [
        ['move', '#shortcut-notepad', 560],
        ['click', 'double'],
        ['open', 'notepad'],
        ['wait', 340],
        ['focus', '#notepad', 1.48, 660, 'out'],
        ['wait', 620],
        ['notepadType', '\n[08-20 03:13] 17号机又亮了，椅子还是空的。\n', 72],
        ['wait', 460],
        ['notepadType', '[08-20 03:13] 没人碰桌子，光标自己往后移。\n', 72],
        ['sound', 'heartbeat'],
        ['wait', 1200],
        ['reset', 600]
      ]
    },
    {
      title: '周宇的消息',
      duration: 10500,
      actions: [
        ['alert', { from: 'rain', time: '03:13', text: '林默，别再翻交接单了。' }],
        ['wait', 620],
        ['move', '#tray-qq', 600],
        ['click'],
        ['chat', 'rain'],
        ['shake', 340],
        ['wait', 620],
        ['message', { from: 'rain', time: '03:13', text: '卡是我的。可我到家就睡了。那晚说在后门的不是我。' }],
        ['wait', 1750],
        ['message', { from: 'rain', time: '03:13', text: '桌角的白耳机我都不要了。天快亮了，你下机回家吧。' }],
        ['wait', 1850],
        ['focus', '#chat', 1.42, 700, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 1350],
        ['reset', 580]
      ]
    },
    {
      title: '拒绝关机',
      duration: 9000,
      actions: [
        ['open', 'cmd'],
        ['focus', '#cmd', 1.46, 660, 'out'],
        ['cmdType', 'shutdown -s -f -t 0\n', 56],
        ['wait', 340],
        ['sound', 'error'],
        ['cmdLine', '\n错误 (5): 拒绝访问。\n'],
        ['wait', 420],
        ['cmdLine', '原因: 会话 [风过无痕] 尚未离开 17 号机。\n\n'],
        ['wait', 620],
        ['glitch', 2],
        ['sound', 'noise'],
        ['wait', 340],
        ['glitch', 0],
        ['tape', true],
        ['cmdType', '门早就锁上了。\n', 85],
        ['wait', 1400],
        ['reset', 520]
      ]
    },
    {
      title: '别关机',
      duration: 12500,
      actions: [
        ['open', 'chat'],
        ['move', '#draft', 420, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.84, 560],
        ['type', [
          { literal: '我想回家' },
          { pause: 1050 },
          { erase: 4 },
          { pause: 480 },
          { spell: 'bie', words: ['别', '憋', '瘪'], interval: 78, hold: 200 },
          { spell: 'guan', words: ['关', '管', '观'], interval: 78, hold: 200 },
          { spell: 'ji', words: ['机', '记', '及'], interval: 78, hold: 220 },
          { pause: 650 }
        ]],
        ['focus', '#chat-choice', 2.65, 450],
        ['move', '#dismiss-chat', 470, 0.25, 0.6],
        ['wait', 360],
        ['hijack', '#send', 2500, 0.8, 0.6],
        ['click'],
        ['send'],
        ['reset', 560],
        ['clock', '03:14'],
        ['sound', 'knock'],
        ['wait', 450]
      ]
    },
    {
      title: '回滚 03:14',
      duration: 8500,
      actions: [
        ['wait', 900],
        ['glitch', 2],
        ['wait', 360],
        ['blackout', true],
        ['sound', 'noise'],
        ['glitch', 0],
        ['wait', 480],
        ['blackout', false],
        ['bsod', {
          code: '0x00000314 (0x20060817, 0x00000017, 0x03140314, 0x00000000)',
          file: 'XINGHE_17.SYS',
          lines: [
            '正在将 XINGHE-17 会话回滚至 2006-08-17 03:14 快照……',
            '上机状态：保持连接（请勿关闭电源）。'
          ]
        }],
        ['wait', 4800]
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
  tagline: '第一季终章 · 更正启事 · 空座交接单 · 黑白光标争夺 · 03:14 回滚',
  aliases: ['s1e04'],
  show: ep04Show
}
