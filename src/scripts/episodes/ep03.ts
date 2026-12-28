import type { Episode, Props, Show } from '../../engine/types'
import { archive } from '../archive'

const ep03Assets: Props = {
  ...archive,
  groups: [
    {
      ...archive.groups[0],
      friends: [
        {
          id: 'self',
          nick: archive.me.nick,
          number: archive.me.number,
          face: archive.me.face,
          status: '离线',
          signature: '不要回头。',
          ip: '192.168.0.17',
          location: '东河市 星河网吧 17号机（本机）'
        },
        ...archive.groups[0].friends
      ]
    },
    ...archive.groups.slice(1)
  ],
  cmd: {
    initial:
      'Microsoft Windows XP [版本 5.1.2600]\n(C) 版权所有 1985-2001 Microsoft Corp.\n\nC:\\Documents and Settings\\Seat17>'
  },
  track: {
    name: '末班车 - 夜间电台',
    length: 204,
    lyrics: [
      [0, '末班车　·　夜间电台'],
      [5, '穿过东街最后一盏灯'],
      [10, '旧站牌下 空着一个人'],
      [15, '等一班 不会来的车'],
      [19.5, '别再敲命令行了'],
      [22, '耳机还插在主机上'],
      [24.5, '右下角快三点十四了'],
      [27, '黑屏反光里　少了一个人'],
      [31, '你听见谁在敲门'],
      [38, '门外其实没人'],
      [46, '椅子上是空的'],
      [54, '⋯ ⋯']
    ]
  }
}

export const ep03Show: Show = {
  assets: ep03Assets,
  initial: {
    clock: '03:07',
    date: '2006年8月19日 星期六',
    windows: ['player', 'qq', 'ie'],
    playing: true,
    friend: 'self',
    page: 'news',
    messages: [],
    cmdText: ep03Assets.cmd!.initial
  },
  scenes: [
    {
      title: '凌晨查源',
      duration: 8500,
      actions: [
        ['titlecard', { date: '2006-08-19  03:07', title: '用 cmd 查 17 号机的连接，它回了话', subtitle: 'EP03 · 局域网异常连接' }],
        ['wait', 1900],
        ['sound', 'noise'],
        ['titlecard', null],
        ['wait', 280],
        ['open', 'cmd'],
        ['focus', '#cmd', 1.44, 680, 'out'],
        ['cmdType', 'ping 192.168.0.17 -n 2\n', 54],
        ['cmdLine', '\n正在 Ping 192.168.0.17 具有 32 字节的数据:\n'],
        ['wait', 360],
        ['cmdLine', '来自 192.168.0.17 的回复: 字节=32 时间<1ms TTL=128\n'],
        ['wait', 360],
        ['cmdLine', '来自 192.168.0.17 的回复: 字节=32 时间=0ms  状态=本地\n'],
        ['sound', 'heartbeat'],
        ['wait', 1450],
        ['reset', 620]
      ]
    },
    {
      title: '端口与应答',
      duration: 10500,
      actions: [
        ['focus', '#cmd', 1.46, 620, 'out'],
        ['cmdLine', '\nC:\\Documents and Settings\\Seat17>'],
        ['cmdType', 'netstat -ano | find "314"\n', 52],
        ['wait', 360],
        ['cmdLine', '  TCP 192.168.0.17:3140 192.168.0.17:3140 LISTENING PID 0314\n'],
        ['wait', 420],
        ['cmdLine', '  TCP 192.168.0.17:3140 192.168.0.17:0000 ESTABLISHED PID 0314\n'],
        ['sound', 'noise'],
        ['glitch', 1],
        ['wait', 320],
        ['glitch', 0],
        ['wait', 560],
        ['cmdLine', '\nC:\\Documents and Settings\\Seat17>'],
        ['cmdType', 'whoami\n', 66],
        ['wait', 420],
        ['sound', 'heartbeat'],
        ['cmdType', 'XINGHE-17\\linmo (已离线)\n', 68],
        ['wait', 420],
        ['cmdType', '桌角那副白耳机，怎么一直没动？\n', 72],
        ['wait', 1250],
        ['reset', 600]
      ]
    },
    {
      title: '歌词变了',
      duration: 9000,
      actions: [
        ['open', 'player'],
        ['move', '#player', 560],
        ['focus', '#player', 2.1, 720, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 2150],
        ['wait', 2150],
        ['tape', true],
        ['glitch', 2],
        ['wait', 360],
        ['glitch', 0],
        ['wait', 1000],
        ['reset', 640]
      ]
    },
    {
      title: '网页乱码',
      duration: 8500,
      actions: [
        ['open', 'ie'],
        ['move', '#ie .ie-tools button[title="刷新"]', 600],
        ['click'],
        ['navigate', 'broken', 740],
        ['glitch', 1],
        ['wait', 440],
        ['glitch', 0],
        ['scroll', 180, 860],
        ['sound', 'noise'],
        ['wait', 950],
        ['alert', { from: 'self', time: '03:13', text: '别查 IP 了，是我。' }],
        ['wait', 1050],
        ['move', '#tray-qq', 660],
        ['click'],
        ['chat', 'self'],
        ['shake', 360],
        ['wait', 720]
      ]
    },
    {
      title: '另一只手',
      duration: 14500,
      actions: [
        ['move', '#friend-ip', 540],
        ['ip', true],
        ['focus', '#chat', 1.44, 680, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 1100],
        ['ip', false],
        ['reset', 520],
        ['move', '#draft', 480, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.82, 620],
        ['type', [
          { literal: '你不是我？' },
          { pause: 550 },
          { erase: 5 },
          { pause: 320 },
          { spell: 'wo', words: ['我', '握', '卧'], hold: 220 },
          { spell: 'zai', words: ['在', '再', '载'], hold: 220 },
          { spell: 'na', words: ['哪', '那', '拿'], hold: 240 },
          { literal: '？' }
        ]],
        ['focus', '#chat-choice', 2.1, 520],
        ['move', '#dismiss-chat', 520, 0.25, 0.6],
        ['wait', 320],
        ['hijack', '#send', 1650, 0.8, 0.6],
        ['click'],
        ['send'],
        ['clock', '03:14'],
        ['sound', 'knock'],
        ['wait', 500]
      ]
    },
    {
      title: '黑屏之后',
      duration: 9000,
      actions: [
        ['message', { from: 'self', time: '03:14', text: '把显示器关了，看看黑屏。' }],
        ['wait', 1200],
        ['blackout', true],
        ['sound', 'noise'],
        ['wait', 1200],
        ['sound', 'knock'],
        ['wait', 900],
        ['blackout', false],
        ['wait', 500],
        ['message', { from: 'self', time: '03:14', text: '刚才反光里，椅子上是空的。' }],
        ['focus', '#chat', 1.46, 820, 'slow'],
        ['play', false],
        ['wait', 2200]
      ]
    }
  ]
}

export const ep03: Episode = {
  id: 'ep03',
  code: 'EP03',
  season: 1,
  seasonTitle: '星河网吧',
  era: '2006',
  title: '追踪 17 号机',
  tagline: 'cmd查源 · 诡异歌词 · 黑白光标初现 · 黑屏空座',
  aliases: ['s1e03'],
  show: ep03Show
}
