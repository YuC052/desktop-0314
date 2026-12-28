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
      [19.5, '别再敲 cmd 命令了'],
      [22, '我一直在听你打字'],
      [24.5, '你刚看右下角时间了吗'],
      [27, '屏幕反光里　多了一个人'],
      [31, '这次　不是从后门来的'],
      [38, '是你自己点开我的'],
      [46, '抬头看黑屏'],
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
        ['titlecard', { date: '2006-08-19  03:07', title: '我用 cmd 追踪 17 号机的 IP，结果它回复了我', subtitle: 'EP03 · 局域网异常连接' }],
        ['wait', 1950],
        ['sound', 'noise'],
        ['titlecard', null],
        ['wait', 280],
        ['open', 'cmd'],
        ['focus', '#cmd', 1.44, 680, 'out'],
        ['cmdType', 'ping 192.168.0.17 -n 2\n', 56],
        ['cmdLine', '\n正在 Ping 192.168.0.17 具有 32 字节的数据:\n'],
        ['wait', 380],
        ['cmdLine', '来自 192.168.0.17 的回复: 字节=32 时间<1ms TTL=128\n'],
        ['wait', 380],
        ['cmdLine', '来自 192.168.0.17 的回复: 字节=32 时间=0ms  距离=0.3m\n'],
        ['sound', 'heartbeat'],
        ['wait', 1450],
        ['reset', 640]
      ]
    },
    {
      title: '端口与反控',
      duration: 10500,
      actions: [
        ['focus', '#cmd', 1.46, 620, 'out'],
        ['cmdLine', '\nC:\\Documents and Settings\\Seat17>'],
        ['cmdType', 'netstat -ano | find "314"\n', 54],
        ['wait', 360],
        ['cmdLine', '  TCP 192.168.0.17:3140 192.168.0.17:3140 LISTENING PID 0314\n'],
        ['wait', 420],
        ['cmdLine', '  TCP 192.168.0.17:3140 [你身后]:0000     ESTABLISHED PID 0314\n'],
        ['sound', 'noise'],
        ['glitch', 1],
        ['wait', 320],
        ['glitch', 0],
        ['wait', 620],
        ['cmdLine', '\nC:\\Documents and Settings\\Seat17>'],
        ['cmdType', 'whoami\n', 68],
        ['wait', 420],
        ['sound', 'heartbeat'],
        ['cmdType', '不是你。\n', 105],
        ['wait', 420],
        ['cmdType', '你已经占着我的座位 48 小时了。\n', 80],
        ['wait', 1350],
        ['reset', 640]
      ]
    },
    {
      title: '歌词变了',
      duration: 9500,
      actions: [
        ['open', 'player'],
        ['move', '#player', 600],
        ['focus', '#player', 2.1, 740, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 2250],
        ['wait', 2350],
        ['tape', true],
        ['glitch', 2],
        ['wait', 380],
        ['glitch', 0],
        ['wait', 1100],
        ['reset', 680]
      ]
    },
    {
      title: '网页乱码',
      duration: 8500,
      actions: [
        ['open', 'ie'],
        ['move', '#ie .ie-tools button[title="刷新"]', 620],
        ['click'],
        ['navigate', 'broken', 760],
        ['glitch', 1],
        ['wait', 460],
        ['glitch', 0],
        ['scroll', 180, 880],
        ['sound', 'noise'],
        ['av', {
          title: '瑞星杀毒软件 2006 - 局域网入侵拦截',
          level: '异常环回连接 · 拦截失败',
          threat: 'RemoteShell.Seat17.0314',
          file: 'C:\\WINDOWS\\system32\\cmd.exe',
          detail: '警告：远端入侵源 IP 与本机完全一致。'
        }],
        ['wait', 1400],
        ['alert', { from: 'self', time: '03:13', text: '别查了，是我。' }],
        ['wait', 1050],
        ['move', '#tray-qq', 680],
        ['click'],
        ['chat', 'self'],
        ['shake', 360],
        ['wait', 720]
      ]
    },
    {
      title: '自己的离线来信',
      duration: 13000,
      actions: [
        ['move', '#friend-ip', 600],
        ['ip', true],
        ['focus', '#chat', 1.44, 740, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 1300],
        ['ip', false],
        ['reset', 560],
        ['move', '#draft', 520, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.82, 700],
        ['type', [
          { spell: 'ni', words: ['你', '尼', '拟'] },
          { spell: 'bu', words: ['不', '步', '布'] },
          { spell: 'shi', words: ['是', '时', '事'] },
          { spell: 'wo', words: ['我', '握', '卧'], hold: 300 },
          { literal: '？' },
          { pause: 420 },
          { erase: 5 },
          { pause: 240 },
          { spell: 'wo', words: ['我', '握', '卧'] },
          { spell: 'zai', words: ['在', '再', '载'] },
          { spell: 'na', words: ['哪', '那', '拿'], hold: 260 },
          { literal: '？' }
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
      title: '反光里的人',
      duration: 10000,
      actions: [
        ['message', { from: 'self', time: '03:14', text: '抬头看黑屏。' }],
        ['wait', 720],
        ['glitch', 2],
        ['error', 'Windows - 身份冲突', '账号 37561902 已在 17 号机登录，无法同时存在两个你。'],
        ['wait', 620],
        ['glitch', 3],
        ['av', {
          title: '瑞星杀毒软件 2006 - 核心进程异常',
          level: '终端接管警告',
          threat: 'Identity.Mirror.0314',
          file: 'C:\\WINDOWS\\system32\\lsass.exe',
          detail: '检测到当前键盘输入并非来自机位正前方。'
        }],
        ['wait', 720],
        ['blackout', true],
        ['sound', 'noise'],
        ['glitch', 0],
        ['wait', 950],
        ['sound', 'knock'],
        ['wait', 620],
        ['blackout', false],
        ['bsod', {
          code: '0x00000314 (0x19216800, 0x00000017, 0x00000314, 0x20060819)',
          file: 'TCPIP_17.SYS',
          lines: [
            '检测到本机与远端地址完全重合，系统已中断会话。',
            '刚才黑屏那 1 秒，屏幕反光里站在你身后的是谁？'
          ]
        }],
        ['wait', 2400],
        ['titlecard', {
          date: '2006-08-19  03:14',
          title: '刚才黑屏那 1 秒，你看见自己了吗？',
          subtitle: 'EP03 完 · 下集终章《EP04 寻人启事的真正名字》'
        }],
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
  tagline: 'cmd反控 · 诡异歌词 · 自己发来QQ · 黑屏反光',
  aliases: ['s1e03'],
  show: ep03Show
}
