import type { Episode, Props, Show } from '../../engine/types'
import { season2Archive } from '../season2'

const ep05Assets: Props = {
  ...season2Archive
}

export const ep05Show: Show = {
  assets: ep05Assets,
  initial: {
    clock: '03:09',
    date: '2004年11月12日 星期五',
    windows: ['player', 'qq', 'ie'],
    playing: true,
    friend: 'suhe',
    page: 'forum',
    messages: [],
    notepadFile: ep05Assets.notepad!.file,
    notepadText: ep05Assets.notepad!.initial
  },
  scenes: [
    {
      title: '贴吧偷拍',
      duration: 10000,
      actions: [
        ['titlecard', { date: '2004-11-12  03:09 · 星河网吧出事两年前', title: '回到两年前的东河二中——高三学生许言的机房桌面', subtitle: '第二季 EP05 · 实验楼四楼三号微机室' }],
        ['wait', 1950],
        ['sound', 'noise'],
        ['titlecard', null],
        ['wait', 260],
        ['move', '#post-1 img', 620, 0.55, 0.45],
        ['wait', 580],
        ['scroll', 265, 620],
        ['move', '#post-3 .posted', 600, 0.88, 0.8],
        ['focus', '#post-3 .posted', 1.78, 860, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 1600],
        ['reset', 680]
      ]
    },
    {
      title: '飞鸽广播',
      duration: 10500,
      actions: [
        ['move', '#shortcut-lan', 580],
        ['click', 'double'],
        ['open', 'lan'],
        ['focus', '#lan', 1.42, 680, 'out'],
        ['wait', 420],
        ['clock', '03:10'],
        ['lanMsg', { fromHost: 'LAB3-17', fromIp: '10.14.0.17', time: '03:10', text: '谁把总闸拉了？我的《末班车》广播稿还没拷出来。' }],
        ['wait', 1450],
        ['lanHost', { id: 'node00', host: 'NODE-00', user: '渡口值班员', ip: '10.14.0.0', group: '邮电旧环网', online: true, eerie: true }],
        ['sound', 'noise'],
        ['glitch', 1],
        ['wait', 280],
        ['glitch', 0],
        ['lanMsg', { fromHost: 'NODE-00', fromIp: '10.14.0.0', time: '03:14', text: '[内网强制广播] 已建立 17 号机桌面备份，请勿切断电源。', eerie: true }],
        ['sound', 'heartbeat'],
        ['wait', 1750],
        ['reset', 620]
      ]
    },
    {
      title: '异常邮件',
      duration: 10500,
      actions: [
        ['open', 'mail'],
        ['mailSelect', 'm_notice'],
        ['focus', '#mail', 1.32, 680, 'out'],
        ['wait', 1650],
        ['move', '#mail-attach', 620],
        ['click'],
        ['open', 'viewer'],
        ['reset', 460],
        ['wait', 320],
        ['move', '#photo-image', 560, 0.27, 0.35],
        ['click'],
        ['zoom', 3.4, 0.27, 0.35, 840],
        ['sound', 'heartbeat'],
        ['wait', 2300],
        ['close', 'viewer']
      ]
    },
    {
      title: '苏禾的否认',
      duration: 9000,
      actions: [
        ['clock', '03:12'],
        ['alert', { from: 'suhe', time: '03:12', text: '许言？贴吧 3 楼不是我发的，我今晚一直在宿舍。' }],
        ['wait', 620],
        ['move', '#tray-qq', 640],
        ['click'],
        ['chat', 'suhe'],
        ['shake', 360],
        ['wait', 720],
        ['message', { from: 'suhe', time: '03:12', text: '放学录完广播太晚了，借你的橡皮明天早自习还你——刚才谁用我号在机房登的？' }],
        ['wait', 920],
        ['move', '#friend-ip', 580],
        ['ip', true],
        ['focus', '#chat', 1.44, 740, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 1650],
        ['ip', false],
        ['reset', 560]
      ]
    },
    {
      title: '提醒别来',
      duration: 11000,
      actions: [
        ['move', '#draft', 520, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.82, 720],
        ['type', [
          { spell: 'bie', words: ['别', '憋', '瘪'] },
          { spell: 'lai', words: ['来', '赖', '莱'] },
          { spell: 'ji', words: ['机', '记', '及'] },
          { spell: 'fang', words: ['房', '放', '方'] },
          { literal: '，' },
          { spell: 'suo', words: ['锁', '所', '缩'] },
          { spell: 'hao', words: ['好', '号', '豪'] },
          { spell: 'men', words: ['门', '们', '闷'], hold: 240 }
        ]],
        ['move', '#send', 520],
        ['click'],
        ['send'],
        ['reset', 560],
        ['clock', '03:14'],
        ['sound', 'knock']
      ]
    },
    {
      title: '门外的橡皮',
      duration: 9000,
      actions: [
        ['tape', true],
        ['open', 'lan'],
        ['focus', '#lan', 1.46, 680, 'out'],
        ['wait', 620],
        ['lanMsg', { fromHost: 'NODE-00', fromIp: '10.14.0.0', time: '03:14', text: '17 号机防尘布已掀开。绿铁门外面的人拿着一块橡皮，正在等你。', eerie: true }],
        ['sound', 'heartbeat'],
        ['wait', 1500],
        ['sound', 'knock'],
        ['wait', 2800]
      ]
    }
  ]
}

export const ep05: Episode = {
  id: 'ep05',
  code: 'EP05',
  season: 2,
  seasonTitle: '二中三号微机室',
  era: '2004',
  title: '微机室 17 号防尘布',
  tagline: '校园贴吧 · 飞鸽传书2004 · 异常邮件 · 门玻璃人影',
  aliases: ['s2e01'],
  show: ep05Show
}
