import type { Episode, Show } from '../../engine/types'
import { asProfile } from '../../profiles/characters'
import { createXuyanProfile } from '../../profiles/xuyan'
import { buildXuyanPersonalProps } from '../season5'

/**
 * 第五季 EP19（S05E03）· 《一碗面，分开算》
 * 视角：许言（零点自习室）个人 ThinkPad 笔记本（整齐编号目录 + 唯一未编号的「苏禾的东西」）
 * 对应《代收人》EP19：退件投诉 → 拼桌小票（停在表情不点） → 锁定同位置翻两张面票 → 报销/报失 → 1999 寄存卡并件章程 → 复写压痕与新取件号
 */
const xuyanBase = createXuyanProfile('2010')
const ep19Assets = buildXuyanPersonalProps({
  groups: [
    ...xuyanBase.groups,
    {
      name: '站务清退来信',
      friends: [
        asProfile('shenning', {
          id: 'shenning',
          remark: '宁可走路',
          status: '在线',
          signature: '不是一家人，别给我并一张单。'
        })
      ]
    }
  ],
  mail: {
    clientTitle: 'Foxmail 6.5（许言 · 同步站务清退邮箱）',
    account: 'xuyan_archive@163.example',
    folder: '收件箱',
    selectedId: 'm_noodle',
    items: [
      {
        id: 'm_noodle',
        from: '宁可走路（省城来信）',
        fromAddr: 'walk_alone@prov-mail.example',
        to: '东河老站清退台',
        subject: '不是一家人',
        date: '2010-11-11 03:06',
        unread: true,
        attachment: '牛肉面小票_0148_0149.jpg (2张)',
        openApp: 'viewer',
        body: [
          '我们就拼个桌。面馆师傅一块儿算了，我非叫人家拆开重打。',
          '后面十几个人催着骂我。你笑吧。',
          '附件两张四块五小票拍在同一只手上。你看看哪儿不一样。'
        ]
      }
    ]
  }
})

export const ep19Show: Show = {
  assets: ep19Assets,
  initial: {
    clock: '03:08',
    date: '2010年11月11日 星期四',
    windows: ['qq', 'mail'],
    playing: false,
    friend: 'shenning',
    page: 'news',
    messages: []
  },
  scenes: [
    {
      title: '退件',
      duration: 8500,
      actions: [
        // Keep Xu Yan's numbered folders + unnumbered "苏禾的东西", open Foxmail, and QQ ("周宇（听雨）") simultaneously readable.
        ['wait', 900],
        ['move', '#shortcut-xy-01', 460],
        ['wait', 320],
        ['move', '#shortcut-suhe-folder', 560],
        ['wait', 640],
        ['open', 'mail'],
        ['move', '#mail-m_noodle', 520],
        ['click'],
        ['mailSelect', 'm_noodle'],
        ['wait', 3600]
      ]
    },
    {
      title: '拼桌',
      duration: 9500,
      actions: [
        ['alert', { from: 'shenning', time: '03:09', text: '后面十几个人骂我小气，为四块五让人重打小票。你笑吧。' }],
        ['clock', '03:09'],
        ['wait', 540],
        ['move', '#tray-qq', 520],
        ['click'],
        ['chat', 'shenning'],
        ['focus', '#chat', 1.24, 640, 'slow'],
        ['wait', 1500],
        // Xu Yan moves to the smiley button, pauses, does NOT click.
        ['move', '#chat-emoji', 640],
        ['wait', 2200],
        ['reset', 520]
      ]
    },
    {
      title: '差在哪儿',
      duration: 11000,
      actions: [
        ['viewerMedia', {
          name: '牛肉面小票_0148.jpg (1/2)',
          date: '2010-11-10 12:18',
          doc: { kind: 'receipt-noodle', title: '小票 1', variant: 1 }
        }],
        ['open', 'viewer'],
        ['focus', '#photo-image', 1.44, 680, 'out'],
        ['wait', 2400],
        // Flip in exact same pixel position: ￥4.50 same, mode changes from 代结 同行 2 人 -> 本桌 1 人
        ['sound', 'click'],
        ['viewerMedia', {
          name: '牛肉面小票_0149.jpg (2/2)',
          date: '2010-11-10 12:18',
          doc: { kind: 'receipt-noodle', title: '小票 2', variant: 2 }
        }],
        ['wait', 2200],
        ['sound', 'click'],
        ['viewerMedia', {
          name: '牛肉面小票_0148.jpg (1/2)',
          date: '2010-11-10 12:18',
          doc: { kind: 'receipt-noodle', title: '小票 1', variant: 1 }
        }],
        ['focus', '#receipt-mode', 1.82, 660, 'slow'],
        ['wait', 2200],
        ['reset', 540]
      ]
    },
    {
      title: '她要什么',
      duration: 10500,
      actions: [
        ['open', 'chat'],
        ['clock', '03:11'],
        ['move', '#draft', 460, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.62, 560],
        ['type', [
          { literal: '我给你报' },
          { spell: 'xiao', words: ['销', '失', '消'], pick: 1, hold: 340 },
          { pause: 650 },
          { erase: 5 },
          { pause: 260 }
        ]],
        ['reset', 500],
        ['message', { from: 'shenning', time: '03:12', text: '我找的不是面钱。能不能替我查那天，谁把两件行李并到我一张票底下了？' }],
        ['clock', '03:12'],
        ['focus', '#chat', 1.24, 640, 'slow'],
        ['wait', 2400],
        ['reset', 500]
      ]
    },
    {
      title: '旧章程',
      duration: 10500,
      actions: [
        ['viewerMedia', {
          name: '19990313_老站寄存卡_原件.jpg',
          date: '1999-03-13',
          doc: { kind: 'luggage-1999', title: '1999 寄存卡', carbonZoom: false }
        }],
        ['open', 'viewer'],
        ['focus', '#photo-image', 1.36, 680, 'out'],
        ['sound', 'heartbeat'],
        ['wait', 4200],
        ['move', '#photo-image', 620, 0.84, 0.45],
        ['wait', 2100],
        ['reset', 540]
      ]
    },
    {
      title: '存根',
      duration: 10000,
      actions: [
        ['clock', '03:14'],
        ['viewerMedia', {
          name: '19990313_寄存卡_复写联放大.jpg',
          date: '2010-11-11 03:14',
          doc: { kind: 'luggage-1999', title: '寄存卡复写联', carbonZoom: true }
        }],
        ['focus', '#photo-image', 1.22, 760, 'slow'],
        ['sound', 'printer'],
        ['wait', 2400],
        ['tremor', 0.45],
        ['move', '#luggage-new-code', 880, 0.94, 0.85],
        ['wait', 3600]
      ]
    }
  ]
}

export const ep19: Episode = {
  id: 'ep19',
  code: 'EP19',
  season: 5,
  seasonTitle: '东河老火车站',
  era: '2010',
  title: '一碗面，分开算',
  tagline: '许言个人桌面 · 宁可走路来信 · 同框翻看两张面票 · 1999 并件寄存卡',
  aliases: ['s5e03'],
  show: ep19Show
}
