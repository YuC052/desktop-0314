import type { Episode, Props, Show } from '../../engine/types'
import { season3Archive } from '../season3'

const ep11Assets: Props = {
  ...season3Archive
}

export const ep11Show: Show = {
  assets: ep11Assets,
  initial: {
    clock: '03:07',
    date: '2008年10月18日 星期六',
    windows: ['player', 'qq', 'ie'],
    playing: true,
    friend: 'xuyan',
    page: 'radio',
    messages: [],
    cmdText: ep11Assets.cmd!.initial
  },
  scenes: [
    {
      title: '许言亮明身份',
      duration: 9000,
      actions: [
        ['titlecard', { date: '2008-10-18  03:07', title: '匿名发件人报了名字，硬盘里翻出一份 1999 年的老台账', subtitle: '第三季 EP11 · 七个节点' }],
        ['wait', 1900],
        ['sound', 'noise'],
        ['titlecard', null],
        ['wait', 240],
        ['alert', { from: 'xuyan', time: '03:07', text: '陆沉，我叫许言，04 年东河二中的，苏禾是我同学。' }],
        ['wait', 560],
        ['move', '#tray-qq', 560],
        ['click'],
        ['chat', 'xuyan'],
        ['shake', 320],
        ['wait', 620],
        ['message', { from: 'xuyan', time: '03:08', text: '旧硬盘里藏着一份老台账，开 cmd 看 C:\\FERRY\\nodes.ini。' }],
        ['wait', 2000]
      ]
    },
    {
      title: '1999 旧台账',
      duration: 11500,
      actions: [
        ['open', 'cmd'],
        ['focus', '#cmd', 1.44, 640, 'out'],
        ['cmdType', 'type C:\\FERRY\\nodes.ini\n', 46],
        ['wait', 260],
        ['cmdLine', '\n东河市专用线路台账（1999年建档）\n'],
        ['wait', 300],
        ['cmdLine', '01  旧邮电局交换机房      1999  在用\n'],
        ['wait', 320],
        ['cmdLine', '02  东河二中三号微机室    2004  已封存\n'],
        ['wait', 320],
        ['cmdLine', '03  东街星河网吧17号      2006  已拆迁\n'],
        ['wait', 320],
        ['cmdLine', '04  广电塔午夜直播间      2008  接入中\n'],
        ['wait', 340],
        ['cmdLine', '05  市人民医院旧病案库    ----  待核对\n'],
        ['wait', 340],
        ['cmdLine', '06  老火车站调度室        ----  待核对\n'],
        ['wait', 340],
        ['cmdLine', '07  [东河市外·字迹已涂黑] ----  未知\n'],
        ['sound', 'heartbeat'],
        ['wait', 2800],
        ['reset', 560]
      ]
    },
    {
      title: '2009 年的工牌',
      duration: 9000,
      actions: [
        ['open', 'ie'],
        ['radioState', { listeners: 17, live: true }],
        ['radioPost', {
          author: '夜班DJ阿沉',
          time: '2009-03-14 03:14',
          text: '谁要是在市医院旧病案库捡到我的广电工牌，千万别开 17 号机。',
          eerie: true
        }],
        ['move', '#radio-post-1', 580, 0.88, 0.78],
        ['focus', '#radio-post-1', 1.49, 780, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 3200],
        ['reset', 580]
      ]
    },
    {
      title: '沈砚来信',
      duration: 9500,
      actions: [
        ['open', 'mail'],
        ['mailReceive', {
          id: 'r_shen_live',
          from: '沈砚',
          fromAddr: 'shenyan@dhpost.example',
          to: '许言; 周宇; 陆沉',
          subject: '别再往下查了',
          date: '2008-10-18 03:12',
          unread: true,
          eerie: true,
          body: [
            '许言、周宇、陆沉：',
            '1999 年铺这条线，不是为了吓唬谁。查到这儿就够了。',
            '陆沉，别急着回消息。先看看你背后导播玻璃。'
          ]
        }],
        ['mailSelect', 'r_shen_live'],
        ['sound', 'dialup'],
        ['focus', '#mail', 1.34, 680, 'out'],
        ['sound', 'heartbeat'],
        ['wait', 3800],
        ['reset', 580]
      ]
    },
    {
      title: '别来这',
      duration: 11500,
      actions: [
        ['chat', 'rain'],
        ['move', '#draft', 420, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.84, 540],
        ['type', [
          { literal: '快来电台' },
          { pause: 950 },
          { erase: 4 },
          { pause: 420 },
          { spell: 'bie', words: ['别', '憋', '瘪'], interval: 78, hold: 180 },
          { spell: 'lai', words: ['来', '赖', '莱'], interval: 78, hold: 180 },
          { spell: 'zhe', words: ['这', '着', '折'], interval: 78, hold: 200 },
          { pause: 550 }
        ]],
        ['focus', '#chat-choice', 2.65, 450],
        ['move', '#dismiss-chat', 470, 0.25, 0.6],
        ['wait', 320],
        ['hijack', '#send', 2400, 0.8, 0.6],
        ['click'],
        ['send'],
        ['reset', 500],
        ['clock', '03:14'],
        ['sound', 'knock']
      ]
    },
    {
      title: '我去拉闸',
      duration: 9500,
      actions: [
        ['chat', 'xuyan'],
        ['message', { from: 'me', to: 'xuyan', time: '03:14', text: '我去配线间拉总闸，你先别下线。' }],
        ['wait', 2200],
        ['sound', 'knock'],
        ['blackout', true],
        ['sound', 'noise'],
        ['wait', 720],
        ['blackout', false],
        ['open', 'ie'],
        ['radioState', { listeners: 17, live: true }],
        ['radioPost', {
          author: '夜班DJ阿沉',
          time: '03:14',
          song: '末班车',
          text: '配线间门打不开了。刚才拉闸的时候，我看见话筒前还坐着一个人。',
          eerie: true
        }],
        ['move', '#radio-post-1', 560, 0.88, 0.78],
        ['focus', '#radio-post-1', 1.49, 760, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 3500]
      ]
    }
  ]
}

export const ep11: Episode = {
  id: 'ep11',
  code: 'EP11',
  season: 3,
  seasonTitle: 'FM 93.14 午夜电台',
  era: '2008',
  title: '七个节点',
  tagline: '许言现身 · 1999 旧台账 · 2009 工牌留言 · 沈砚来信 · 夺权改字 · 拉闸后的人',
  aliases: ['s3e03'],
  show: ep11Show
}
