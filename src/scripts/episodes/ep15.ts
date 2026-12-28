import type { Episode, Props, Show } from '../../engine/types'
import { season4Archive } from '../season4'

const ep15Assets: Props = {
  ...season4Archive,
  track: {
    name: '末班车 (旧病案库 17 号柜录播).mp3',
    length: 204,
    lyrics: [
      [0, '末班车 · 距离十周年还剩 24 小时'],
      [6, '老楼地下室 紧挨着 17 号冷柜'],
      [12, '没有广播线的走廊 传来了电流声'],
      [18, '2004 的机房 2006 的网吧 2008 的电台'],
      [25, '十年前的急救灯 今夜在地下室重亮'],
      [31, '别给绿铁门外面的人开门'],
      [35, '陈建国正在旧邮电局门口盯着'],
      [40, '第五盏灯亮了 第六站是老火车站'],
      [48, 'K314 次末班车 明天进站'],
      [55, '⋯ ⋯']
    ]
  }
}

export const ep15Show: Show = {
  assets: ep15Assets,
  initial: {
    clock: '03:07',
    date: '2009年03月13日 星期五',
    windows: ['player', 'qq', 'ie'],
    playing: true,
    friend: 'rain',
    page: 'news',
    messages: [],
    cmdText: ep15Assets.cmd!.initial
  },
  scenes: [
    {
      title: '地下室搬迁公告',
      duration: 9500,
      actions: [
        ['titlecard', { date: '2009-03-13  03:07', title: '距离 1999 年 3 月 14 日十周年，只剩下最后二十四小时', subtitle: '第四季 EP15 · 旧太平间 17 号柜通道' }],
        ['wait', 1950],
        ['sound', 'noise'],
        ['titlecard', null],
        ['wait', 260],
        ['move', '#ie .news h2', 580],
        ['focus', '#ie .news h2', 1.58, 720, 'slow'],
        ['wait', 820],
        ['scroll', 120, 860],
        ['sound', 'beeper'],
        ['wait', 1750],
        ['reset', 580]
      ]
    },
    {
      title: '五节点实时连接',
      duration: 11500,
      actions: [
        ['open', 'cmd'],
        ['focus', '#cmd', 1.44, 640, 'out'],
        ['cmdType', 'netstat -an | find "3140"\n', 48],
        ['wait', 280],
        ['cmdLine', '\nTCP  10.14.5.17:3140  10.14.0.0:3140   ESTABLISHED [NODE-01 沈砚]\n'],
        ['wait', 360],
        ['cmdLine', 'TCP  10.14.5.17:3140  10.14.0.17:3140  ESTABLISHED [NODE-02 苏禾]\n'],
        ['wait', 360],
        ['cmdLine', 'TCP  10.14.5.17:3140  192.168.0.17:3140 ESTABLISHED [NODE-03 林默]\n'],
        ['wait', 360],
        ['cmdLine', 'TCP  10.14.5.17:3140  10.14.4.17:3140  ESTABLISHED [NODE-04 陆沉]\n'],
        ['wait', 420],
        ['cmdLine', 'TCP  10.14.5.17:3140  10.14.6.17:3140  HANDSHAKING [NODE-06 老火车站]\n'],
        ['sound', 'heartbeat'],
        ['wait', 2600],
        ['reset', 580]
      ]
    },
    {
      title: '幽灵飞鸽预警',
      duration: 9500,
      actions: [
        ['sound', 'noise'],
        ['glitch', 1],
        ['open', 'lan'],
        ['wait', 260],
        ['glitch', 0],
        ['focus', '#lan', 1.44, 660, 'out'],
        ['wait', 380],
        ['lanMsg', { fromHost: 'RADIO-17 (2008)', fromIp: '10.14.4.17', time: '03:11', text: '【陆沉】：顾明！走廊敲门声不是我们，沈砚接通了老楼配电房，马上从东侧消防梯走！', eerie: true }],
        ['wait', 1500],
        ['lanMsg', { fromHost: 'XINGHE-17 (2006)', fromIp: '192.168.0.17', time: '03:12', text: '【林默】：把 1999 病案号交给周宇和许言，别一个人留在 17 号机前！', eerie: true }],
        ['sound', 'heartbeat'],
        ['wait', 2100],
        ['reset', 560]
      ]
    },
    {
      title: '陈老师的秘信',
      duration: 10000,
      actions: [
        ['open', 'mail'],
        ['mailReceive', {
          id: 'h_chen_secret',
          from: '陈建国 (原二中微机室)',
          fromAddr: 'chenjg_old@dhpost.example',
          to: '顾明; 许言; 周宇',
          subject: '【绝密】明天凌晨是十周年，绝不能让第六节点在无人看守时亮屏',
          date: '2009-03-13 03:12',
          unread: true,
          eerie: true,
          body: [
            '孩子们：这五年我一直藏在旧邮电局对面，看着沈工的 00 号交换机灯一盏盏亮起来。',
            '明天 2009-03-14 凌晨三点十四，是 1999 年 K314 次列车事故整十周年。我已经把老火车站旧售票厅的钥匙藏在站台值班室铁盒里——顾明，立刻撤出地下室，和周宇、许言汇合！'
          ]
        }],
        ['mailSelect', 'h_chen_secret'],
        ['sound', 'dialup'],
        ['focus', '#mail', 1.34, 680, 'out'],
        ['sound', 'heartbeat'],
        ['wait', 3500],
        ['reset', 580]
      ]
    },
    {
      title: '急促敲门与夺权',
      duration: 10000,
      actions: [
        ['open', 'player'],
        ['tape', true],
        ['chat', 'rain'],
        ['message', { from: 'rain', time: '03:13', text: '顾明！我和许言已经到老住院楼东侧消防梯口了，快冲出来！' }],
        ['wait', 560],
        ['move', '#draft', 460, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.82, 620],
        ['type', [
          { spell: 'kuai', words: ['快', '块', '筷'] },
          { spell: 'jiu', words: ['救', '就', '旧'] },
          { spell: 'wo', words: ['我', '握', '卧'], hold: 200 },
          { pause: 280 },
          { erase: 3 },
          { pause: 180 },
          { spell: 'men', words: ['门', '们', '闷'] },
          { spell: 'yi', words: ['已', '以', '一'] },
          { spell: 'suo', words: ['锁', '所', '缩'], hold: 200 }
        ]],
        ['hijack', '#send', 480],
        ['click'],
        ['send'],
        ['reset', 480],
        ['clock', '03:14'],
        ['sound', 'knock']
      ]
    },
    {
      title: '地下室断电',
      duration: 9500,
      actions: [
        ['glitch', 2],
        ['av', {
          title: '瑞星杀毒软件 2009 - 老楼配电异常',
          level: 'NODE-05 物理电源切断失败',
          threat: 'Arch17.Power.Override',
          file: 'C:\\HIS_ARCHIVE\\NODE05_LOCK.SYS',
          detail: '警告：地下病案库电磁门锁已由 10.14.0.0 接管。'
        }],
        ['wait', 620],
        ['blackout', true],
        ['sound', 'beeper'],
        ['glitch', 0],
        ['wait', 760],
        ['sound', 'knock'],
        ['wait', 460],
        ['blackout', false],
        ['bsod', {
          code: '0x00000314 (0x19990314, 0x00000005, 0x00000006, 0x20090313)',
          file: 'ARCH17_LOCK_0314.SYS',
          lines: [
            '节点 #05（市医院旧病案库）已完成十周年预热。',
            '倒计时 24 小时：1999-03-14 原始签字档案即将解锁。'
          ]
        }],
        ['wait', 2200],
        ['titlecard', {
          date: '2009-03-13  03:14',
          title: '十年前的 3 月 14 日凌晨，渡口计划才真正第一次开机。',
          subtitle: '第四季 EP15 完 · 下集季终《EP16 1999 年 3 月 14 日的签字》'
        }],
        ['wait', 2300]
      ]
    }
  ]
}

export const ep15: Episode = {
  id: 'ep15',
  code: 'EP15',
  season: 4,
  seasonTitle: '市医院旧病案库',
  era: '2009',
  title: '17 号停尸柜的广播',
  tagline: '五节点净网连接 · 幽灵飞鸽预警 · 陈建国五年后首度密信 · 地下室断电封门',
  aliases: ['s4e03'],
  show: ep15Show
}
