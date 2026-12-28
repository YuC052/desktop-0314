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
    signature: '为了林默、苏禾和陆沉，这次绝不退缩。',
    status: '在线',
    ip: '10.14.4.17',
    location: '东河市 广电塔老楼(已断网)'
  },
  groups: [
    {
      name: '天亮以前调查组',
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
      '=== 周宇 · 03:14 跨季线索整理 ===\nNODE-02 (2004)：东河二中三号机房 → 苏禾失联\nNODE-03 (2006)：东街星河网吧17号机 → 林默失联\nNODE-04 (2008)：广电塔午夜直播间 → 陆沉失联\n'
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
      duration: 9500,
      actions: [
        ['titlecard', { date: '2008-10-19  03:10', title: '主播陆沉失联后，连夜走进断网演播室开机的人，是周宇', subtitle: '第三季 EP12 · 季终章《凌晨三点十四分的直播间》' }],
        ['wait', 1950],
        ['sound', 'noise'],
        ['titlecard', null],
        ['wait', 260],
        ['move', '#ie .news h2', 600],
        ['focus', '#ie .news h2', 1.6, 740, 'slow'],
        ['wait', 820],
        ['scroll', 110, 860],
        ['sound', 'heartbeat'],
        ['wait', 1750],
        ['reset', 620]
      ]
    },
    {
      title: '周宇的调查笔记',
      duration: 10500,
      actions: [
        ['move', '#shortcut-notepad', 560],
        ['click', 'double'],
        ['open', 'notepad'],
        ['wait', 320],
        ['focus', '#notepad', 1.46, 680, 'out'],
        ['wait', 520],
        ['notepadType', '\n[03:11] 陆沉留下的纸条写着：05-病案库。\n', 72],
        ['wait', 460],
        ['notepadType', '[03:11] 东河市人民医院旧病案库——寂寞沙洲冷在那里值班？\n', 72],
        ['sound', 'heartbeat'],
        ['wait', 1200],
        ['reset', 580]
      ]
    },
    {
      title: '双主角正式结盟',
      duration: 8500,
      actions: [
        ['alert', { from: 'xuyan', time: '03:12', text: '周宇！陆沉断电前把广电塔底层的加密档案全转给我了。' }],
        ['wait', 560],
        ['move', '#tray-qq', 580],
        ['click'],
        ['chat', 'xuyan'],
        ['shake', 320],
        ['wait', 620],
        ['message', { from: 'xuyan', time: '03:12', text: '林默、苏禾和陆沉都还在 03:14 同步层里！我买了明早回东河的火车票。' }],
        ['wait', 1500],
        ['message', { from: 'xuyan', time: '03:12', text: '明天我们一起去第五个节点——市医院旧病案库！' }],
        ['focus', '#chat', 1.42, 700, 'slow'],
        ['wait', 1400],
        ['reset', 560]
      ]
    },
    {
      title: '断网自启的直播间',
      duration: 10500,
      actions: [
        ['open', 'ie'],
        ['navigate', 'radio', 680],
        ['sound', 'radio'],
        ['glitch', 1],
        ['radioState', { listeners: 4, live: true }],
        ['wait', 280],
        ['glitch', 0],
        ['radioPost', {
          author: '林默 · 苏禾 · 陆沉 [NODE-02/03/04]',
          time: '03:13',
          text: '周宇、许言！去市医院旧病案库找 1999 年的原始清单，我们都在门后！',
          eerie: true
        }],
        ['wait', 1100],
        ['radioPost', {
          author: '沈砚 [NODE-01 · 注册于 1999-03-14]',
          time: '03:14',
          song: '末班车 (1999母带)',
          text: '七节点即将过半。欢迎新听众，下一站：东河市人民医院旧病案库。',
          eerie: true
        }],
        ['move', '#radio-post-1', 560, 0.88, 0.78],
        ['focus', '#radio-post-1', 1.72, 820, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 2500],
        ['reset', 580]
      ]
    },
    {
      title: '第五节点唤醒',
      duration: 11500,
      actions: [
        ['open', 'cmd'],
        ['focus', '#cmd', 1.44, 620, 'out'],
        ['cmdLine', '\n[NODE-01 远程下发指令]\n'],
        ['cmdType', '> SYNC NODE-05 [市医院旧病案库] ... READY\n', 46],
        ['wait', 480],
        ['reset', 480],
        ['open', 'chat'],
        ['move', '#draft', 440, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.82, 580],
        ['type', [
          { spell: 'ni', words: ['你', '尼', '拟'] },
          { spell: 'shi', words: ['是', '时', '事'] },
          { spell: 'shui', words: ['谁', '水', '睡'], hold: 200 },
          { pause: 260 },
          { erase: 3 },
          { pause: 180 },
          { spell: 'xia', words: ['下', '夏', '吓'] },
          { spell: 'yi', words: ['一', '以', '已'] },
          { spell: 'zhan', words: ['站', '战', '占'], hold: 180 },
          { literal: '？' }
        ]],
        ['hijack', '#send', 480],
        ['click'],
        ['send'],
        ['reset', 460],
        ['clock', '03:14'],
        ['sound', 'knock']
      ]
    },
    {
      title: '未完待续 · 病案库',
      duration: 9500,
      actions: [
        ['tape', true],
        ['glitch', 3],
        ['av', {
          title: '瑞星杀毒软件 2008 - 环网唤醒通知',
          level: 'NODE-05 准备就绪',
          threat: 'Ferryman.Node05.Wake',
          file: 'C:\\FERRY\\NODE05_HOSPITAL.SYS',
          detail: '目标地址：东河市人民医院旧病案库 17 号检索机。'
        }],
        ['wait', 720],
        ['blackout', true],
        ['sound', 'noise'],
        ['glitch', 0],
        ['wait', 420],
        ['blackout', false],
        ['bsod', {
          code: '0x00000314 (0x19990314, 0x00000004, 0x00000005, 0x20090314)',
          file: 'NODE05_WAKE_0314.SYS',
          lines: [
            '东河环网 4 / 7 节点已连通，NODE-01（沈砚）保持在线。',
            '下一个 03:14 将在东河市人民医院旧病案库 17 号检索机亮屏。'
          ]
        }],
        ['wait', 2600],
        ['titlecard', {
          date: '未完待续  ·  03:14 东河环网档案',
          title: '四个节点已连通，三个节点仍在沉睡。下一站：市医院旧病案库。',
          subtitle: '第三季 完 · 第四季《旧病案库 17 号检索机》长线连载筹备中'
        }],
        ['wait', 2600]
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
  tagline: '第三季终章 · 周宇视角接棒 · 沈砚现身 · 唤醒第四季节点05',
  aliases: ['s3e04'],
  show: ep12Show
}
