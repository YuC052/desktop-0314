import type { Episode, Props, Show } from '../../engine/types'
import { season2Archive } from '../season2'

const ep07Assets: Props = {
  ...season2Archive,
  notepad: {
    file: '广播站借用单.txt',
    initial:
      '=== 东河二中校园广播站 器材借用单 ===\n日期：2004-11-14\n磁带编号：#02（TDK 60分钟空白带）\n录入曲目：《末班车》试音版\n'
  },
  mail: {
    account: 'xuyan@dh2z.edu.example',
    folder: '收件箱',
    selectedId: 'm_shen',
    items: [
      {
        id: 'm_shen',
        from: '沈砚 (旧邮电局)',
        fromAddr: 'shenyan@dhpost.example',
        to: '陈建国 <chenjg@dh2z.edu.example>',
        subject: '[渡口计划] 节点 #02 采样溢出，请封存实验楼四楼后梯',
        date: '2004-11-14 03:14',
        unread: true,
        eerie: true,
        body: [
          '老陈：',
          '三号机房 17 号机已经录进了不该录的人声，03:14 的底噪直接串到了校园广播功放里。',
          '请立刻焊死四楼西侧消防门，别清空 C:\\FERRY 里的备份盘，等东街买家把这批机器拉走。',
          '—— 沈砚（老邮电局）'
        ]
      },
      ...season2Archive.mail!.items
    ]
  }
}

export const ep07Show: Show = {
  assets: ep07Assets,
  initial: {
    clock: '03:08',
    date: '2004年11月14日 星期日',
    windows: ['player', 'qq', 'ie'],
    playing: true,
    friend: 'suhe',
    page: 'qzone',
    messages: [],
    notepadFile: ep07Assets.notepad!.file,
    notepadText: ep07Assets.notepad!.initial
  },
  scenes: [
    {
      title: '屋顶电台空间',
      duration: 10000,
      actions: [
        ['titlecard', { date: '2004-11-14  03:08', title: '苏禾的 QQ 空间多了一篇加密日志，访客栏写着“渡口值班员”', subtitle: '第二季 EP07 · 白鸽的屋顶电台' }],
        ['wait', 1950],
        ['sound', 'noise'],
        ['titlecard', null],
        ['wait', 280],
        ['move', '#qzone-entry', 600, 0.45, 0.3],
        ['wait', 720],
        ['move', '#visitor-eerie', 680, 0.55, 0.5],
        ['focus', '#visitor-eerie', 2.04, 860, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 1800],
        ['reset', 680]
      ]
    },
    {
      title: '渡口计划绝密邮件',
      duration: 11000,
      actions: [
        ['open', 'mail'],
        ['mailSelect', 'm_shen'],
        ['sound', 'dialup'],
        ['focus', '#mail', 1.34, 720, 'out'],
        ['wait', 2200],
        ['move', '#mail-preview', 620, 0.45, 0.52],
        ['sound', 'heartbeat'],
        ['wait', 2600],
        ['mailReceive', {
          id: 'm_dropout',
          from: '苏禾 (自动草稿)',
          fromAddr: 'suhe@dh2z.edu.example',
          to: '许言 <xuyan@dh2z.edu.example>',
          subject: '不要来四楼消防门找我',
          date: '2004-11-14 03:14',
          unread: true,
          eerie: true,
          body: [
            '许言，门外一直在放我录的《末班车》。',
            '里面有个人叫林默，他说两年后他也会坐上 17 号机。'
          ]
        }],
        ['mailSelect', 'm_dropout'],
        ['wait', 2200],
        ['reset', 620]
      ]
    },
    {
      title: '磁带借用单',
      duration: 9500,
      actions: [
        ['move', '#shortcut-notepad', 560],
        ['click', 'double'],
        ['open', 'notepad'],
        ['wait', 320],
        ['focus', '#notepad', 1.48, 680, 'out'],
        ['clock', '03:12'],
        ['notepadType', '\n[03:12] 归还状态：磁带留在四楼机房\n', 74],
        ['wait', 420],
        ['clock', '03:13'],
        ['notepadType', '[03:13] 借用人：苏禾（西侧消防门反锁，联系不上）\n', 74],
        ['sound', 'heartbeat'],
        ['wait', 1500],
        ['reset', 600]
      ]
    },
    {
      title: '消防门外',
      duration: 11000,
      actions: [
        ['alert', { from: 'suhe', time: '03:13', text: '我被锁在四楼消防门外了……不对，锁门的怎么是里面的我？' }],
        ['wait', 520],
        ['move', '#tray-qq', 560],
        ['click'],
        ['chat', 'suhe'],
        ['shake', 340],
        ['move', '#draft', 460, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.82, 660],
        ['type', [
          { spell: 'bie', words: ['别', '憋', '瘪'] },
          { spell: 'peng', words: ['碰', '捧', '棚'] },
          { spell: 'men', words: ['门', '们', '闷'] },
          { literal: '，' },
          { spell: 'wo', words: ['我', '握', '卧'] },
          { spell: 'shang', words: ['上', '尚', '伤'] },
          { spell: 'lou', words: ['楼', '漏', '露'], hold: 240 }
        ]],
        ['move', '#send', 500],
        ['click'],
        ['send'],
        ['reset', 520]
      ]
    },
    {
      title: '门开了',
      duration: 9000,
      actions: [
        ['tape', true],
        ['clock', '03:14'],
        ['sound', 'knock'],
        ['open', 'lan'],
        ['focus', '#lan', 1.4, 660, 'out'],
        ['lanHost', { id: 'suhe_lan', host: 'LAB3-17', user: '苏禾 (四楼消防门)', ip: '10.14.0.17', group: '三号机房', online: true, eerie: true }],
        ['lanMsg', { fromHost: 'LAB3-17', fromIp: '10.14.0.17', time: '03:14', text: '消防门从里面开了。许言，你怎么一直背对着我不回头？', eerie: true }],
        ['sound', 'heartbeat'],
        ['wait', 2800],
        ['reset', 560]
      ]
    },
    {
      title: '留给许言的半句话',
      duration: 9500,
      actions: [
        ['open', 'chat'],
        ['focus', '#chat', 1.46, 680, 'out'],
        ['wait', 560],
        ['message', { from: 'suhe', time: '03:14', text: '许言，消防门自己合上了。借你的橡皮我放你桌肚里了，明天放学别——' }],
        ['sound', 'knock'],
        ['wait', 1900],
        ['sound', 'heartbeat'],
        ['wait', 3600]
      ]
    }
  ]
}

export const ep07: Episode = {
  id: 'ep07',
  code: 'EP07',
  season: 2,
  seasonTitle: '二中三号微机室',
  era: '2004',
  title: '未发出的退学邮件',
  tagline: '苏禾QQ空间 · 沈砚渡口计划邮件 · 消防门反锁',
  aliases: ['s2e03'],
  show: ep07Show
}
