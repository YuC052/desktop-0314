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
          '三号机房 17 号终端已录得非授权驻留会话，03:14 采样溢出到校园广播功放。',
          '请立即焊死四楼西侧消防门，严禁清空 C:\\FERRY 镜像，等东街买家接手这批机器——节点 #03 已就位。',
          '—— 沈砚（NODE-01）'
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
        ['notepadType', '\n[03:12] 异常底噪：混入 FM 93.14 载波\n', 74],
        ['wait', 420],
        ['notepadType', '[03:13] 借用人：苏禾（未归还 · 滞留四楼）\n', 74],
        ['sound', 'heartbeat'],
        ['wait', 1500],
        ['reset', 600]
      ]
    },
    {
      title: '强行开门',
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
          { spell: 'kai', words: ['开', '凯', '楷'] },
          { spell: 'men', words: ['门', '们', '闷'], hold: 260 },
          { pause: 380 },
          { erase: 3 },
          { pause: 220 },
          { spell: 'wo', words: ['我', '握', '卧'] },
          { spell: 'kai', words: ['开', '凯', '楷'] },
          { spell: 'men', words: ['门', '们', '闷'], hold: 240 }
        ]],
        ['hijack', '#send', 540],
        ['click'],
        ['send'],
        ['reset', 520]
      ]
    },
    {
      title: '杀毒与反锁',
      duration: 9000,
      actions: [
        ['tape', true],
        ['clock', '03:14'],
        ['sound', 'knock'],
        ['open', 'lan'],
        ['lanHost', { id: 'suhe_lan', host: 'LAB3-17', user: '苏禾 (门外)', ip: '10.14.0.17', group: 'NODE-02', online: true, eerie: true }],
        ['lanMsg', { fromHost: 'LAB3-17', fromIp: '10.14.0.17', time: '03:14', text: '门开了。许言，你怎么一直背对着我？', eerie: true }],
        ['wait', 1100],
        ['av', {
          title: '瑞星杀毒软件 2004 - 实时监控',
          level: '节点 #02 采样完成',
          threat: 'Backdoor.Ferry.Node02',
          file: 'C:\\FERRY\\suhe_0314.dat',
          detail: '拦截失败：新会话已写入渡口环网。'
        }],
        ['wait', 1800],
        ['av', {
          title: '瑞星杀毒软件 2004 - 核心防护失效',
          level: '外部节点介入',
          threat: 'Observer.ShenYan.01',
          file: 'C:\\WINDOWS\\system32\\winlogon.exe',
          detail: '来自 NODE-01 的远程连接已锁定消防门。'
        }],
        ['wait', 1800]
      ]
    },
    {
      title: '里面的封条',
      duration: 9500,
      actions: [
        ['glitch', 3],
        ['error', 'Windows - 访问被拒绝', '实验楼四楼西侧消防门已从内部封闭。'],
        ['wait', 620],
        ['blackout', true],
        ['sound', 'noise'],
        ['glitch', 0],
        ['wait', 900],
        ['sound', 'knock'],
        ['wait', 620],
        ['blackout', false],
        ['bsod', {
          code: '0x00000314 (0x20041114, 0x00000002, 0x53554845, 0x00009314)',
          file: 'NODE02_DOOR_0314.SYS',
          lines: [
            '节点 #02（东河二中三号微机室）驻留采样已满载。',
            '正在等待载体移交至节点 #03（东街星河网吧）。'
          ]
        }],
        ['wait', 2500],
        ['titlecard', {
          date: '2004-11-14  03:14',
          title: '那天晚上，四楼消防门的封条，是从里面贴上的。',
          subtitle: '第二季 EP07 完 · 下集季终《EP08 二手机房拍卖单》'
        }],
        ['wait', 2400]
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
