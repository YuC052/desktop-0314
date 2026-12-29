import type { Episode, Props, Show } from '../../engine/types'
import { season3Archive } from '../season3'

// Season 3 Finale POV shift: Zhou Yu (听雨) takes over the dark studio workstation after Lu Chen vanishes
const ep12Assets: Props = {
  ...season3Archive,
  me: {
    id: 'me',
    nick: '听雨',
    number: '402178691',
    face: 'cat',
    signature: '林默、苏禾、陆沉，总得有人去把他们找回来。',
    status: '在线',
    ip: '10.14.4.17',
    location: '东河市 广电塔老楼(已断网)'
  },
  groups: [
    {
      name: '天亮以前',
      friends: [
        {
          id: 'xuyan',
          nick: '零点自习室',
          number: '18403142',
          face: 'star',
          status: '在线',
          signature: '已买明早回东河的火车票',
          ip: '219.140.82.14',
          location: '省城 火车站候车室'
        },
        {
          id: 'night',
          nick: '寂寞沙洲冷',
          number: '311558076',
          face: 'moon',
          status: '离开',
          signature: '市人民医院旧病案库 · 值夜班',
          ip: '218.76.92.17',
          location: '东河市 人民医院旧楼'
        },
        {
          id: 'luchen',
          nick: '夜班DJ阿沉',
          number: '80314931',
          face: 'moon',
          status: '离线',
          signature: '2008-10-18 03:14 离线',
          ip: '10.14.4.17',
          location: '东河广电塔 演播室B'
        },
        {
          id: 'linmo',
          nick: '风过无痕',
          number: '37561902',
          face: 'boy',
          status: '离线',
          signature: '2006-08-17 03:14 离线',
          ip: '192.168.0.17',
          location: '东河市 星河网吧 17号机'
        },
        {
          id: 'suhe',
          nick: '白鸽不回信',
          number: '20941703',
          face: 'flower',
          status: '离线',
          signature: '2004-11-14 03:14 离线',
          ip: '10.14.0.17',
          location: '东河二中 三号微机室'
        }
      ]
    }
  ],
  radio: {
    ...season3Archive.radio!,
    listeners: 0,
    live: false,
    statusText: '网线已物理断开 · 本地离线缓存',
    notice: '广电塔老楼已停播检修，切勿擅自开机',
    posts: [
      {
        author: '系统公告',
        time: '2008-10-19 00:00',
        text: 'FM 93.14 午夜网络电台停播检修，演播室 B 已断网封闭。'
      }
    ]
  },
  notepad: {
    file: '周宇的调查笔记.txt',
    initial:
      '周宇的笔记（广电塔老楼）\n02（2004）二中微机室 — 苏禾\n03（2006）星河网吧17号 — 林默\n04（2008）广电塔直播间 — 陆沉\n'
  },
  cmd: {
    initial:
      'Microsoft Windows XP [版本 5.1.2600]\n(C) 版权所有 1985-2001 Microsoft Corp.\n\nC:\\RADIO\\STUDIO_B>'
  }
}

export const ep12Show: Show = {
  assets: ep12Assets,
  initial: {
    clock: '03:10',
    date: '2008年10月19日 星期日',
    windows: ['player', 'qq', 'ie'],
    playing: true,
    friend: 'xuyan',
    page: 'news',
    messages: [],
    notepadFile: ep12Assets.notepad!.file,
    notepadText: ep12Assets.notepad!.initial,
    cmdText: ep12Assets.cmd!.initial
  },
  scenes: [
    {
      title: '停播快讯',
      duration: 9000,
      actions: [
        ['titlecard', { date: '2008-10-19  03:10', title: '陆沉失联次日，周宇连夜进了断网演播室', subtitle: '第三季 EP12 · 凌晨三点十四分的直播间' }],
        ['wait', 1900],
        ['sound', 'noise'],
        ['titlecard', null],
        ['wait', 260],
        ['move', '#ie .news h2', 580],
        ['focus', '#ie .news h2', 1.6, 700, 'slow'],
        ['wait', 700],
        ['scroll', 110, 820],
        ['sound', 'heartbeat'],
        ['wait', 1700],
        ['reset', 580]
      ]
    },
    {
      title: '周宇的笔记',
      duration: 9500,
      actions: [
        ['move', '#shortcut-notepad', 540],
        ['click', 'double'],
        ['open', 'notepad'],
        ['wait', 280],
        ['focus', '#notepad', 1.46, 660, 'out'],
        ['wait', 420],
        ['notepadType', '\n[03:11] 话筒旁留着磁带，纸套上写着：05 病案库。\n', 64],
        ['wait', 420],
        ['notepadType', '[03:11] 市人民医院旧病案库——寂寞沙洲冷在那儿值夜班。\n', 64],
        ['sound', 'heartbeat'],
        ['wait', 1100],
        ['reset', 540]
      ]
    },
    {
      title: '商量找人',
      duration: 9000,
      actions: [
        ['alert', { from: 'xuyan', time: '03:12', text: '周宇，陆沉断电前把台账和录音全发给我了。' }],
        ['wait', 560],
        ['move', '#tray-qq', 560],
        ['click'],
        ['chat', 'xuyan'],
        ['shake', 300],
        ['wait', 600],
        ['message', { from: 'xuyan', time: '03:12', text: '林默、苏禾、陆沉都没走远。我买了明早回东河的火车票。' }],
        ['wait', 1600],
        ['message', { from: 'xuyan', time: '03:12', text: '明早汇合，一起去市医院旧病案库找人。' }],
        ['focus', '#chat', 1.42, 680, 'slow'],
        ['wait', 1800],
        ['reset', 540]
      ]
    },
    {
      title: '断网的直播间',
      duration: 13500,
      actions: [
        ['open', 'ie'],
        ['navigate', 'radio', 640],
        ['sound', 'radio'],
        ['glitch', 1],
        ['radioState', { listeners: 4, live: true }],
        ['wait', 260],
        ['glitch', 0],
        ['radioPost', {
          author: '林默 · 苏禾 · 陆沉',
          time: '03:13',
          text: '周宇、许言，去市医院旧病案库查 1999 年的原始清单，我们都在门后。',
          eerie: true
        }],
        ['move', '#radio-post-1', 540, 0.88, 0.78],
        ['focus', '#radio-post-1', 1.49, 760, 'slow'],
        ['wait', 3500],
        ['radioPost', {
          author: '沈砚',
          time: '03:14',
          song: '末班车 (1999母带)',
          text: '七处旧址已亮 4/7。四位听众都在了——下一站？',
          eerie: true
        }],
        ['sound', 'heartbeat'],
        ['wait', 3800],
        ['reset', 560]
      ]
    },
    {
      title: '4/7 · 下一站？',
      duration: 9500,
      actions: [
        ['open', 'cmd'],
        ['focus', '#cmd', 1.44, 520, 'out'],
        ['clock', '03:14'],
        ['cmdLine', '\n[台账更新]\n'],
        ['cmdType', '4/7 已连通 · 05 市医院旧病案库\n', 42],
        ['wait', 600],
        ['reset', 440],
        ['chat', 'xuyan'],
        ['move', '#draft', 420, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.82, 540],
        ['type', [
          { spell: 'ming', words: ['明', '名', '命'] },
          { spell: 'zao', words: ['早', '找', '造'] },
          { spell: 'yi', words: ['医', '一', '已'] },
          { spell: 'yuan', words: ['院', '远', '原'] },
          { spell: 'jian', words: ['见', '间', '件'], hold: 200 }
        ]],
        ['move', '#send', 380],
        ['click'],
        ['send'],
        ['reset', 440]
      ]
    },
    {
      title: '给谁开的门',
      duration: 9500,
      actions: [
        ['clock', '03:14'],
        ['tape', true],
        ['wait', 700],
        ['alert', { from: 'night', time: '03:14', text: '你不是说明早才来吗？' }],
        ['wait', 700],
        ['move', '#tray-qq', 560],
        ['click'],
        ['chat', 'night'],
        ['shake', 280],
        ['wait', 1100],
        ['message', { from: 'night', time: '03:14', text: '刚刚我给谁开的门？' }],
        ['focus', '#chat', 1.48, 700, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 3800]
      ]
    }
  ]
}

export const ep12: Episode = {
  id: 'ep12',
  code: 'EP12',
  season: 3,
  seasonTitle: 'FM 93.14 午夜电台',
  era: '2008',
  title: '凌晨三点十四分的直播间',
  tagline: '第三季终章 · 周宇接手 · 断网直播间四位听众 · 医院夜班的门',
  aliases: ['s3e04'],
  show: ep12Show
}
