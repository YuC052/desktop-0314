import type { Episode, Props, Show } from '../../engine/types'
import { archive } from '../archive'

const ep02Assets: Props = {
  ...archive,
  qzone: {
    owner: '听雨的深夜空间',
    subtitle: '天亮以前，不说再见。',
    mood: '后门已经封了半年，为什么还有人敲门？',
    entryTitle: '[已加密日志] 17 号机上机记录（请勿外传）',
    entryDate: '2006-08-18 03:14',
    entryLines: [
      '昨晚网管说我凌晨三点往后门走了，可我根本没离开过座位。',
      '如果你在相册里看到 17 号机还亮着，千万不要点开放大。'
    ],
    albumTitle: '星河网吧_凌晨监控快照 (1)',
    visitors: [
      { name: '蓝色の海', face: 'girl', time: '02:35', note: '广东省 深圳市' },
      { name: '寂寞沙洲冷', face: 'moon', time: '02:48', note: '东河市 电信' },
      { name: '你（本机）', face: 'cat', time: '03:14', note: '来自 17 号机', eerie: true }
    ],
    guestbook: [
      { author: '夏天的橘子', time: '2006-08-18 22:14', text: '听说你失踪了？怎么今天空间还换了置顶日志啊，别吓人……' },
      { author: '218.76.＊.＊', time: '2006-08-19 02:51', text: '别看最近访客！那台 17 号机早就被网管断电搬走了。' }
    ]
  },
  notepad: {
    file: '上机记录.txt',
    initial: '=== 星河网吧 机房日志 ===\n日期：2006-08-18\n机位：XINGHE-17（已断电封存）\n备注：03:14 异常未登出\n'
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
      duration: 9000,
      actions: [
        ['titlecard', { date: '2006-08-19  02:58', title: '删掉的 QQ 空间，又多了一条访客记录', subtitle: 'EP02 · 17 号机最后一次登录' }],
        ['wait', 2100],
        ['sound', 'noise'],
        ['titlecard', null],
        ['wait', 400],
        ['move', '#qzone-entry', 680, 0.45, 0.3],
        ['wait', 650],
        ['move', '#visitor-eerie', 780, 0.55, 0.5],
        ['focus', '#visitor-eerie', 2.05, 860, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 1750],
        ['reset', 780]
      ]
    },
    {
      title: '自己敲字的记事本',
      duration: 10500,
      actions: [
        ['move', '#shortcut-notepad', 620],
        ['click', 'double'],
        ['open', 'notepad'],
        ['wait', 520],
        ['blackout', true],
        ['sound', 'noise'],
        ['wait', 260],
        ['blackout', false],
        ['focus', '#notepad', 1.48, 720, 'out'],
        ['sound', 'heartbeat'],
        ['notepadType', '\n[03:14] 我昨晚明明已经下机了。\n', 88],
        ['wait', 720],
        ['notepadType', '[03:14] 那现在坐在电脑前的，是谁？\n', 92],
        ['wait', 1550],
        ['reset', 720]
      ]
    },
    {
      title: '鼠标失控',
      duration: 9500,
      actions: [
        ['move', '#notepad .close', 640],
        ['wait', 320],
        ['sound', 'noise'],
        ['glitch', 1],
        ['open', 'ie'],
        ['hijack', '#qzone-photo', 1120, 0.45, 0.5],
        ['glitch', 0],
        ['click', 'double'],
        ['open', 'viewer'],
        ['wait', 420],
        ['move', '#photo-image', 560, 0.23, 0.32],
        ['click'],
        ['zoom', 3.1, 0.23, 0.32, 780],
        ['sound', 'heartbeat'],
        ['wait', 2350],
        ['close', 'viewer'],
        ['wait', 450]
      ]
    },
    {
      title: '杀毒狂报',
      duration: 10000,
      actions: [
        ['tape', true],
        ['open', 'player'],
        ['glitch', 2],
        ['wait', 360],
        ['glitch', 0],
        ['av', {
          title: '瑞星杀毒软件 2006 - 实时监控',
          level: '高危木马警报 · 无法终止进程',
          threat: 'Backdoor.Win32.TingYu.0314',
          file: 'C:\\WINDOWS\\system32\\xinghe17.exe',
          detail: '清除失败：该进程正在注视当前桌面。'
        }],
        ['focus', '.av-dialog:last-of-type', 1.56, 760, 'out'],
        ['wait', 1550],
        ['reset', 620],
        ['av', {
          title: '瑞星杀毒软件 2006 - 实时监控',
          level: '系统防御已失效',
          threat: 'Rootkit.XingHe.Seat17',
          file: 'C:\\WINDOWS\\drivers\\xinghe17.sys',
          detail: '警告：检测到本地键盘与鼠标被外部接管。'
        }],
        ['wait', 950],
        ['alert', { from: 'rain', time: '03:14', text: '别关杀毒，它拦不住我。' }],
        ['wait', 680],
        ['move', '#tray-qq', 740],
        ['click'],
        ['chat', 'rain'],
        ['shake', 380],
        ['wait', 1350]
      ]
    },
    {
      title: '替你回复',
      duration: 11000,
      actions: [
        ['move', '#draft', 600, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.84, 820],
        ['type', [
          { spell: 'ni', words: ['你', '尼', '拟'] },
          { spell: 'shi', words: ['是', '时', '事'] },
          { spell: 'shui', words: ['谁', '水', '睡'], hold: 340 },
          { pause: 460 },
          { erase: 3 },
          { pause: 260 },
          { spell: 'hui', words: ['回', '会', '灰'], hold: 260 },
          { spell: 'tou', words: ['头', '偷', '投'], hold: 280 }
        ]],
        ['hijack', '#send', 580],
        ['click'],
        ['send'],
        ['reset', 640],
        ['clock', '03:14'],
        ['sound', 'knock'],
        ['glitch', 2],
        ['wait', 420],
        ['glitch', 0],
        ['message', { from: 'rain', time: '03:14', text: '很好。别关机，我正在你后面。' }],
        ['wait', 1200]
      ]
    },
    {
      title: '蓝屏 · 03:14',
      duration: 10000,
      actions: [
        ['glitch', 3],
        ['error', 'Windows - 系统错误', '检测到 17 号机存在重复登录会话。'],
        ['wait', 360],
        ['av', {
          title: '瑞星杀毒软件 2006 - 严重错误',
          level: '防护模块已崩溃',
          threat: 'Backdoor.Win32.TingYu.0314',
          file: 'C:\\WINDOWS\\system32\\winlogon.exe',
          detail: '系统核心已被接管，拒绝关机请求。'
        }],
        ['wait', 460],
        ['error', '来自 17 号机的消息', '你回过头了吗？'],
        ['wait', 620],
        ['blackout', true],
        ['sound', 'noise'],
        ['glitch', 0],
        ['wait', 320],
        ['blackout', false],
        ['bsod', {
          code: '0x00000314 (0x00000017, 0xF78A0314, 0x00000000, 0x20060819)',
          file: 'XINGHE_17.SYS',
          lines: [
            '检测到 17 号机身后存在未注册用户，系统已强制锁定。',
            '请勿关闭电源，请勿回头。'
          ]
        }],
        ['wait', 3600],
        ['titlecard', {
          date: '2006-08-19  03:14',
          title: '你的电脑，现在几点？',
          subtitle: 'EP02 完 · 留言区告诉我你看到第几秒发现的'
        }],
        ['wait', 2800]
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
  tagline: 'QQ空间 · 自打字记事本 · 鼠标夺权 · 杀毒警报 · 蓝屏',
  aliases: ['s1e02'],
  show: ep02Show
}
