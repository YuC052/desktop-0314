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
      '=== 东河二中 旧微机资产转让交接单 ===\n日期：2004-11-15\n去向：东街 · 星河网吧（筹） 共 24 台\n备注：17 号机原盘未清空；另留 1 块只读备份盘由许言保管\n'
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
        subject: '这批旧机今天运去星河网吧，备份盘我留给你了',
        date: '2004-11-15 02:40',
        unread: true,
        eerie: true,
        body: [
          '小许：我离职离开东河了。二中这批旧电脑今天装车卖去东街的星河网吧，买家点名不要清空 17 号机原盘。',
          '我把另一块只读备份硬盘锁在了广播站铁柜里，里头有苏禾那盘《末班车》和全部记录。别留在学校，找个安全的地方寄出去。'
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
        ['cmdLine', '远端占用者: [星河网吧 17号机 :: 2006-08-17 03:14]\n\n'],
        ['sound', 'heartbeat'],
        ['glitch', 2],
        ['wait', 360],
        ['glitch', 0],
        ['cmdType', '这台电脑两年后已经在星河网吧开机了。\n', 70],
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
        ['lanHost', { id: 'xinghe17', host: 'XINGHE-17', user: '林默 / 风过无痕 (2006)', ip: '192.168.0.17', group: '东街星河网吧', online: true, eerie: true }],
        ['wait', 480],
        ['lanMsg', { fromHost: 'XINGHE-17', fromIp: '192.168.0.17', time: '2006-08-17 03:14', text: '有人在吗？！我是林默（风过无痕），星河网吧 17 号机后门打不开！', eerie: true }],
        ['sound', 'heartbeat'],
        ['wait', 1800],
        ['lanMsg', { fromHost: 'LAB3-17', fromIp: '10.14.0.17', time: '2004-11-15 03:14', text: '【苏禾】：别关机，2004 年的四楼也有一扇打不开的门。', eerie: true }],
        ['wait', 1800],
        ['reset', 620]
      ]
    },
    {
      title: '许言的留言',
      duration: 10000,
      actions: [
        ['chat', 'suhe'],
        ['move', '#draft', 480, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.82, 660],
        ['type', [
          { spell: 'bei', words: ['备', '被', '背'] },
          { spell: 'fen', words: ['份', '分', '纷'] },
          { spell: 'pan', words: ['盘', '判', '盼'] },
          { spell: 'wo', words: ['我', '握', '卧'] },
          { spell: 'liu', words: ['留', '流', '六'] },
          { spell: 'zhe', words: ['着', '这', '折'] },
          { literal: '，' },
          { spell: 'deng', words: ['等', '灯', '登'] },
          { spell: 'wo', words: ['我', '握', '卧'], hold: 220 }
        ]],
        ['move', '#send', 500],
        ['click'],
        ['send'],
        ['reset', 520],
        ['clock', '03:14'],
        ['sound', 'knock']
      ]
    },
    {
      title: '四年后的寄件存根',
      duration: 9500,
      actions: [
        ['tape', true],
        ['open', 'notepad'],
        ['notepad', '=== 东河市邮政局 包裹寄件存根 ===\n寄件日期：2008-10-16\n收件地址：东河交通文艺台 FM 93.14 午夜电台\n内件品名：二中 17 号机只读备份硬盘\n寄件人：许言\n附言：请帮我听听，她唱完后说了什么。\n', '邮局寄件存根.txt'],
        ['focus', '#notepad', 1.48, 720, 'out'],
        ['sound', 'heartbeat'],
        ['wait', 1400],
        ['notepadType', '\n[邮戳] 2008-10-16  东河东街支局  已收寄\n', 68],
        ['wait', 3200]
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
