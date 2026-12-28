import type { Episode, Props, Show } from '../../engine/types'
import { season2Archive } from '../season2'

const ep08Assets: Props = {
  ...season2Archive,
  groups: [
    {
      ...season2Archive.groups[0],
      friends: season2Archive.groups[0].friends.map(f =>
        f.id === 'suhe'
          ? { ...f, status: '离线', signature: '2004-11-14 03:14 离线' }
          : f
      )
    },
    ...season2Archive.groups.slice(1)
  ],
  news: {
    site: '东河教育信息网',
    title: '公告：东河二中三号微机室 24 台旧微机完成折价转让',
    date: '2004年11月15日  03:11',
    article: [
      '本网讯　东河市第二中学实验楼三号微机室今日正式完成封存清退。原机房 24 台 CRT 计算机已由东街筹建中的「星河网吧」整体折价收购，将于近日装车运往东街。',
      '据校方证实，原机房管理员陈建国已办理离职手续，高三（4）班学生苏禾因个人原因请长假，暂未返校。',
      '总务处特别提醒：该批设备所含旧硬盘由买方自行重装，校方不再保留原机房局域网数据。'
    ]
  },
  notepad: {
    file: '设备交接清单.txt',
    initial:
      '=== 东河二中 旧微机资产转让交接清单 ===\n数量：24 台（含 17 号机原盘未清空）\n买方：东街 · 星河网吧（筹）\n经办备注：勿覆盖 C:\\FERRY\\FERRY_0314.GHO\n'
  },
  mail: {
    account: 'xuyan@dh2z.edu.example',
    folder: '收件箱',
    selectedId: 'm_chen_last',
    items: [
      {
        id: 'm_chen_last',
        from: '陈老师',
        fromAddr: 'chenjg@dh2z.edu.example',
        to: '许言 <xuyan@dh2z.edu.example>',
        subject: '小许，立刻离开东河，别去查另外六个节点',
        date: '2004-11-15 02:40',
        unread: true,
        eerie: true,
        body: [
          '小许：我离开东河了。当年我只是帮邮电局沈工托管了 00 号备份节点，我真不知道它会记住坐过椅子的人。',
          '苏禾留下的《末班车》试音带里，混进了不属于 2004 年的声音。我已经把一份只读硬盘留在广播站铁柜里——千万别在 03:14 点开它，也别去查星河网吧和另外五个节点！'
        ]
      },
      ...season2Archive.mail!.items
    ]
  }
}

export const ep08Show: Show = {
  assets: ep08Assets,
  initial: {
    clock: '03:11',
    date: '2004年11月15日 星期一',
    windows: ['player', 'qq', 'ie'],
    playing: true,
    friend: 'suhe',
    page: 'news',
    messages: [],
    notepadFile: ep08Assets.notepad!.file,
    notepadText: ep08Assets.notepad!.initial,
    cmdText: ep08Assets.cmd!.initial
  },
  scenes: [
    {
      title: '拍卖通告',
      duration: 9500,
      actions: [
        ['titlecard', { date: '2004-11-15  03:11', title: '二中把 24 台旧电脑卖给了东街一家刚筹建的网吧', subtitle: '第二季 EP08 · 季终章《二手机房拍卖单》' }],
        ['wait', 1950],
        ['sound', 'noise'],
        ['titlecard', null],
        ['wait', 260],
        ['move', '#ie .news h2', 600],
        ['focus', '#ie .news h2', 1.6, 740, 'slow'],
        ['wait', 820],
        ['scroll', 110, 860],
        ['sound', 'heartbeat'],
        ['wait', 1800],
        ['reset', 620]
      ]
    },
    {
      title: '陈老师的忏悔信',
      duration: 10000,
      actions: [
        ['open', 'mail'],
        ['mailSelect', 'm_chen_last'],
        ['focus', '#mail', 1.34, 700, 'out'],
        ['wait', 2400],
        ['move', '#mail-preview', 600, 0.48, 0.58],
        ['sound', 'heartbeat'],
        ['wait', 2600],
        ['reset', 620],
        ['open', 'notepad'],
        ['wait', 1100]
      ]
    },
    {
      title: '格式化遭拒',
      duration: 11000,
      actions: [
        ['open', 'cmd'],
        ['focus', '#cmd', 1.46, 680, 'out'],
        ['cmdType', 'del /f C:\\FERRY\\ferry_0314.gho\n', 54],
        ['wait', 340],
        ['sound', 'error'],
        ['cmdLine', '\n错误 (32): 另一个程序正在使用此文件，进程无法访问。\n'],
        ['wait', 420],
        ['cmdLine', '远端锁持有者: [NODE-03 :: XINGHE-17 :: 2006-08-17 03:14]\n\n'],
        ['sound', 'heartbeat'],
        ['glitch', 2],
        ['wait', 360],
        ['glitch', 0],
        ['cmdType', '它已经被搬进两年后的星河网吧了。\n', 74],
        ['wait', 1200],
        ['reset', 600]
      ]
    },
    {
      title: '来自2006的求救',
      duration: 10000,
      actions: [
        ['open', 'lan'],
        ['focus', '#lan', 1.44, 680, 'out'],
        ['lanHost', { id: 'xinghe17', host: 'XINGHE-17', user: '风过无痕 (2006)', ip: '192.168.0.17', group: 'NODE-03', online: true, eerie: true }],
        ['wait', 480],
        ['lanMsg', { fromHost: 'XINGHE-17', fromIp: '192.168.0.17', time: '2006-08-17 03:14', text: '有人在吗？！我是风过无痕，星河网吧 17 号机后门打不开！', eerie: true }],
        ['sound', 'heartbeat'],
        ['wait', 1800],
        ['lanMsg', { fromHost: 'LAB3-17', fromIp: '10.14.0.17', time: '2004-11-15 03:14', text: '【苏禾】：别关机，这里也有一扇打不开的门。', eerie: true }],
        ['wait', 1800],
        ['reset', 620]
      ]
    },
    {
      title: '许言的记号',
      duration: 10000,
      actions: [
        ['chat', 'suhe'],
        ['move', '#draft', 480, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.82, 660],
        ['type', [
          { spell: 'wo', words: ['我', '握', '卧'] },
          { spell: 'zhao', words: ['找', '照', '招'] },
          { spell: 'ni', words: ['你', '尼', '拟'], hold: 260 },
          { pause: 360 },
          { erase: 3 },
          { pause: 220 },
          { spell: 'deng', words: ['等', '灯', '登'] },
          { spell: 'wo', words: ['我', '握', '卧'], hold: 220 },
          { literal: '93.14' }
        ]],
        ['hijack', '#send', 520],
        ['click'],
        ['send'],
        ['reset', 520],
        ['clock', '03:14'],
        ['sound', 'knock']
      ]
    },
    {
      title: '运往东街',
      duration: 9500,
      actions: [
        ['tape', true],
        ['glitch', 3],
        ['av', {
          title: '瑞星杀毒软件 2004 - 跨时空环网警报',
          level: '节点迁移已启动',
          threat: 'Timeline.Leak.0314',
          file: 'C:\\FERRY\\FERRY_0314.GHO',
          detail: '节点 #02 已完成克隆，目标：东街星河网吧。'
        }],
        ['wait', 820],
        ['blackout', true],
        ['sound', 'noise'],
        ['glitch', 0],
        ['wait', 420],
        ['blackout', false],
        ['bsod', {
          code: '0x00000314 (0x20041115, 0x20060817, 0x00000002, 0x00000003)',
          file: 'FERRY_NODE02.SYS',
          lines: [
            '东河二中三号微机室已封存，24 台终端正在发往东街星河网吧。',
            '剩余 1 块只读备份硬盘，将于 2008 年 10 月抵达 FM 93.14 午夜电台。'
          ]
        }],
        ['wait', 2800],
        ['titlecard', {
          date: '2004-11-15  →  2008-10-16',
          title: '24 台电脑被搬进了星河网吧。而许言留下的备份硬盘，四年后寄到了午夜电台。',
          subtitle: '第二季 完 · 第三季《FM 93.14 午夜电台》接续'
        }],
        ['wait', 2500]
      ]
    }
  ]
}

export const ep08: Episode = {
  id: 'ep08',
  code: 'EP08',
  season: 2,
  seasonTitle: '二中三号微机室',
  era: '2004',
  title: '二手机房拍卖单',
  tagline: '第二季终章 · 星河网吧起源 · 来自2006的跨时空求救',
  aliases: ['s2e04'],
  show: ep08Show
}
