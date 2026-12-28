import type { Episode, Props, Show } from '../../engine/types'
import { season3Archive } from '../season3'

const ep10Assets: Props = {
  ...season3Archive,
  mail: {
    account: 'dj_chen@fm9314.dh-radio.example',
    folder: '听众投稿箱',
    selectedId: 'r_node02',
    items: [
      {
        id: 'r_node02',
        from: '匿名发件人',
        fromAddr: 'node02_archive@163.example',
        to: '陆沉; 周宇',
        subject: '别接前台那块二中旧硬盘',
        date: '2008-10-17 03:07',
        unread: true,
        eerie: true,
        body: [
          '陆主播、周宇：我追查苏禾的下落已经四年了。',
          '04 年东河二中机房和 06 年星河网吧，用的是同一份系统备份。昨晚放的《末班车》，就是苏禾录的。',
          '前台寄来的旧硬盘要是已经接上了，马上拔掉。'
        ]
      },
      ...season3Archive.mail!.items
    ]
  }
}

export const ep10Show: Show = {
  assets: ep10Assets,
  initial: {
    clock: '03:06',
    date: '2008年10月17日 星期五',
    windows: ['player', 'qq', 'ie'],
    playing: true,
    friend: 'rain',
    page: 'radio',
    messages: [],
    notepadFile: ep10Assets.notepad!.file,
    notepadText: ep10Assets.notepad!.initial
  },
  scenes: [
    {
      title: '接上的旧硬盘',
      duration: 9500,
      actions: [
        ['titlecard', { date: '2008-10-17  03:06', title: '前台把一块 2004 年旧硬盘接上了直播机', subtitle: '第三季 EP10 · 寄给电台的旧硬盘' }],
        ['wait', 1900],
        ['sound', 'noise'],
        ['titlecard', null],
        ['wait', 280],
        ['alert', { from: 'rain', time: '03:06', text: '阿沉，前台说那块旧硬盘已经给你接上了？' }],
        ['wait', 620],
        ['move', '#tray-qq', 580],
        ['click'],
        ['chat', 'rain'],
        ['shake', 320],
        ['wait', 620],
        ['message', { from: 'rain', time: '03:07', text: '上面贴着“东河二中 17 号”，刚有人给你邮箱发了信。' }],
        ['focus', '#chat', 1.42, 700, 'slow'],
        ['wait', 1600],
        ['reset', 560]
      ]
    },
    {
      title: '匿名来信',
      duration: 10500,
      actions: [
        ['open', 'mail'],
        ['mailSelect', 'r_node02'],
        ['sound', 'dialup'],
        ['focus', '#mail', 1.34, 700, 'out'],
        ['wait', 2700],
        ['move', '#mail-preview', 560, 0.45, 0.56],
        ['sound', 'heartbeat'],
        ['wait', 3400],
        ['reset', 560]
      ]
    },
    {
      title: '跨年局域网',
      duration: 10000,
      actions: [
        ['sound', 'noise'],
        ['glitch', 1],
        ['open', 'lan'],
        ['wait', 280],
        ['glitch', 0],
        ['focus', '#lan', 1.44, 660, 'out'],
        ['wait', 400],
        ['lanMsg', { fromHost: 'LAB3-17 (2004)', fromIp: '10.14.0.17', time: '03:11', text: '【苏禾】：有人吗？我这边是 2004 年，下课铃一直没停。', eerie: true }],
        ['wait', 2000],
        ['lanMsg', { fromHost: 'XINGHE-17 (2006)', fromIp: '192.168.0.17', time: '03:12', text: '【林默】：听得见，我这边 2006 年。你能听见我敲桌子吗？', eerie: true }],
        ['sound', 'heartbeat'],
        ['wait', 2400],
        ['reset', 560]
      ]
    },
    {
      title: '敲两下',
      duration: 10500,
      actions: [
        ['move', '#shortcut-notepad', 540],
        ['click', 'double'],
        ['open', 'notepad'],
        ['wait', 240],
        ['focus', '#notepad', 1.46, 660, 'out'],
        ['sound', 'knock'],
        ['wait', 260],
        ['sound', 'knock'],
        ['notepadType', '\n[03:12 林默] 我敲了两下桌面，听见了吗？\n', 68],
        ['wait', 520],
        ['sound', 'knock'],
        ['wait', 260],
        ['sound', 'knock'],
        ['notepadType', '[03:12 苏禾] 听见了，两下。我也敲回去两下。\n', 68],
        ['sound', 'heartbeat'],
        ['wait', 1700],
        ['reset', 560]
      ]
    },
    {
      title: '拔不掉的线',
      duration: 9500,
      actions: [
        ['chat', 'xuyan'],
        ['message', { from: 'xuyan', time: '03:13', text: '陆沉，快把硬盘数据线拔了！他们两个碰头了！' }],
        ['wait', 720],
        ['move', '#draft', 460, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.82, 620],
        ['type', [
          { spell: 'ba', words: ['拔', '把', '八'] },
          { spell: 'bu', words: ['不', '布', '步'] },
          { spell: 'diao', words: ['掉', '调', '吊'] },
          { literal: '，' },
          { spell: 'tang', words: ['烫', '躺', '汤'] },
          { spell: 'shou', words: ['手', '受', '收'], hold: 200 }
        ]],
        ['move', '#send', 420],
        ['click'],
        ['send'],
        ['reset', 500],
        ['clock', '03:13']
      ]
    },
    {
      title: '三点十四分',
      duration: 10000,
      actions: [
        ['open', 'notepad'],
        ['focus', '#notepad', 1.48, 640, 'out'],
        ['clock', '03:14'],
        ['tape', true],
        ['glitch', 1],
        ['wait', 240],
        ['glitch', 0],
        ['notepadType', '\n[03:14 苏禾] 你也是从 17 号机进来的？\n', 66],
        ['wait', 620],
        ['notepadType', '[03:14 林默] 是。你那边天亮过吗？\n', 66],
        ['wait', 620],
        ['notepadType', '[03:14 苏禾] 没有，一直都是三点十四。\n', 66],
        ['sound', 'heartbeat'],
        ['wait', 2100]
      ]
    }
  ]
}

export const ep10: Episode = {
  id: 'ep10',
  code: 'EP10',
  season: 3,
  seasonTitle: 'FM 93.14 午夜电台',
  era: '2008',
  title: '寄给电台的旧硬盘',
  tagline: '接上旧硬盘 · 许言匿名来信 · 敲两下相认 · 苏禾与林默对话',
  aliases: ['s3e02'],
  show: ep10Show
}
