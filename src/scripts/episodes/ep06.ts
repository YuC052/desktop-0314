import type { Episode, Props, Show } from '../../engine/types'
import { season2Archive } from '../season2'

const ep06Assets: Props = {
  ...season2Archive,
  track: {
    name: '末班车 (2004 校园广播试音带).mp3',
    length: 196,
    lyrics: [
      [0, '末班车 · 东河二中广播站试音带'],
      [6, '晚自习后 实验楼四楼还亮着灯'],
      [12, '10.14.0.0 正在同步你的硬盘'],
      [18, '2004 年的机房 明天就会停电'],
      [21.5, '这批电脑会卖给东街星河网吧'],
      [24.5, '两年后的 17 号机 还会自己亮屏'],
      [28, '别回头 有人正在翻你的桌面'],
      [36, '把录音带留给三年后的午夜电台'],
      [46, '03:14 不要关机'],
      [54, '⋯ ⋯']
    ]
  }
}

export const ep06Show: Show = {
  assets: ep06Assets,
  initial: {
    clock: '03:06',
    date: '2004年11月13日 星期六',
    windows: ['player', 'qq', 'ie'],
    playing: true,
    friend: 'suhe',
    page: 'forum',
    messages: [],
    notepadFile: ep06Assets.notepad!.file,
    notepadText: ep06Assets.notepad!.initial,
    cmdText: ep06Assets.cmd!.initial
  },
  scenes: [
    {
      title: '废弃内网',
      duration: 10000,
      actions: [
        ['titlecard', { date: '2004-11-13  03:06', title: '三号机房没通外网，可网线尽头连着 1999 年的旧邮电环网', subtitle: '第二季 EP06 · 00 号机跃点追踪' }],
        ['wait', 1950],
        ['sound', 'dialup'],
        ['titlecard', null],
        ['wait', 260],
        ['open', 'cmd'],
        ['focus', '#cmd', 1.44, 680, 'out'],
        ['cmdType', 'tracert -d 10.14.0.0\n', 56],
        ['wait', 340],
        ['cmdLine', '\n  1   <1 ms   10.14.0.1   [DH2Z-LAB3-SW]\n'],
        ['wait', 380],
        ['cmdLine', '  2    1 ms   10.14.0.0   [DONGHE-POST-1999]\n'],
        ['wait', 420],
        ['cmdLine', '  3    0 ms   [FERRY-CORE] 节点 #02 已接入环网\n'],
        ['sound', 'heartbeat'],
        ['wait', 1650],
        ['reset', 620]
      ]
    },
    {
      title: '全员上线',
      duration: 9500,
      actions: [
        ['open', 'lan'],
        ['focus', '#lan', 1.44, 680, 'out'],
        ['wait', 450],
        ['lanHost', { id: 'lab01', host: 'LAB3-01', user: '自动亮屏', ip: '10.14.0.1', group: '三号机房', online: true }],
        ['sound', 'lan'],
        ['wait', 520],
        ['lanHost', { id: 'lab09', host: 'LAB3-09', user: '自动亮屏', ip: '10.14.0.9', group: '三号机房', online: true }],
        ['sound', 'lan'],
        ['wait', 520],
        ['lanHost', { id: 'lab17', host: 'LAB3-17', user: '[已占用:许言]', ip: '10.14.0.17', group: 'NODE-02', online: true, eerie: true }],
        ['lanHost', { id: 'node00', host: 'NODE-00', user: '东河旧邮电局', ip: '10.14.0.0', group: '1999 环网', online: true, eerie: true }],
        ['lanMsg', { fromHost: 'NODE-00', fromIp: '10.14.0.0', time: '03:09', text: '全机房 24 台终端已同步。不要拔网线，母带还没录完。', eerie: true }],
        ['sound', 'heartbeat'],
        ['wait', 2000],
        ['reset', 620]
      ]
    },
    {
      title: '未来歌词',
      duration: 9500,
      actions: [
        ['open', 'player'],
        ['move', '#player', 580],
        ['focus', '#player', 2.08, 740, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 2400],
        ['wait', 2300],
        ['tape', true],
        ['glitch', 2],
        ['wait', 380],
        ['glitch', 0],
        ['wait', 1100],
        ['reset', 640]
      ]
    },
    {
      title: '自写日志与杀毒',
      duration: 10500,
      actions: [
        ['move', '#shortcut-notepad', 560],
        ['click', 'double'],
        ['open', 'notepad'],
        ['blackout', true],
        ['sound', 'noise'],
        ['wait', 240],
        ['blackout', false],
        ['focus', '#notepad', 1.46, 680, 'out'],
        ['notepadType', '\n[03:12] 别让陈老师把这批电脑卖去东街。\n', 74],
        ['wait', 460],
        ['notepadType', '[03:12] 硬盘里的 0314 镜像删不掉。\n', 74],
        ['reset', 560],
        ['av', {
          title: '瑞星杀毒软件 2004 - 硬盘引导区警报',
          level: '未知镜像驻留 · 清除失败',
          threat: 'Ghost.Mirror.Ferry0314',
          file: 'D:\\FERRY_0314.GHO',
          detail: '警告：该镜像正在向本机 17 号扇区反向写入。'
        }],
        ['wait', 1400]
      ]
    },
    {
      title: '苏禾求救',
      duration: 11000,
      actions: [
        ['alert', { from: 'suhe', time: '03:13', text: '许言！广播站录音机自己转了，里面有个男生在喊“星河网吧17号机”！' }],
        ['wait', 560],
        ['move', '#tray-qq', 560],
        ['click'],
        ['chat', 'suhe'],
        ['shake', 340],
        ['move', '#draft', 480, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.82, 660],
        ['type', [
          { spell: 'kuai', words: ['快', '块', '筷'] },
          { spell: 'zou', words: ['走', '奏', '骤'], hold: 240 },
          { pause: 360 },
          { erase: 2 },
          { pause: 220 },
          { spell: 'qu', words: ['去', '取', '区'] },
          { spell: 'ji', words: ['机', '记', '及'] },
          { spell: 'fang', words: ['房', '放', '方'], hold: 240 }
        ]],
        ['hijack', '#send', 540],
        ['click'],
        ['send'],
        ['reset', 540],
        ['clock', '03:14'],
        ['sound', 'knock']
      ]
    },
    {
      title: '镜像锁定',
      duration: 9500,
      actions: [
        ['glitch', 2],
        ['error', 'Windows - 局域网冲突', '主机 NODE-00 已接管三号机房全部端口。'],
        ['wait', 520],
        ['glitch', 3],
        ['av', {
          title: '瑞星杀毒软件 2004 - 严重警报',
          level: '系统时钟被外部同步',
          threat: 'Ring.Sync.1999',
          file: 'C:\\WINDOWS\\drivers\\ferry02.sys',
          detail: '检测到 2006 年远程会话回流至本机。'
        }],
        ['wait', 640],
        ['blackout', true],
        ['sound', 'noise'],
        ['glitch', 0],
        ['wait', 360],
        ['blackout', false],
        ['bsod', {
          code: '0x00000314 (0x20041113, 0x10140000, 0x00000002, 0x19990314)',
          file: 'LAB3_GHO_0314.SYS',
          lines: [
            '检测到 10.14.0.0 环网强行回写硬盘扇区，系统已锁定。',
            '警告：镜像包含尚未发生的时间节点 [XINGHE-17]。'
          ]
        }],
        ['wait', 2600],
        ['titlecard', {
          date: '2004-11-13  03:14',
          title: '2004 年的东河东街上，根本还没有叫“星河”的网吧。',
          subtitle: '第二季 EP06 完 · 下集《EP07 未发出的退学邮件》'
        }],
        ['wait', 2400]
      ]
    }
  ]
}

export const ep06: Episode = {
  id: 'ep06',
  code: 'EP06',
  season: 2,
  seasonTitle: '二中三号微机室',
  era: '2004',
  title: '飞鸽传书 · 00 号机',
  tagline: '1999旧环网 · 24机齐亮 · 剧透2006的歌词 · 镜像蓝屏',
  aliases: ['s2e02'],
  show: ep06Show
}
