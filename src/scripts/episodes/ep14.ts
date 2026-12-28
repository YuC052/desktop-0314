import type { Episode, Props, Show } from '../../engine/types'
import { season4Archive } from '../season4'

const ep14Assets: Props = {
  ...season4Archive,
  his: {
    ...season4Archive.his!,
    initialQuery: 'DH-1999-0314-00',
    selectedId: 'rec_1999'
  },
  mail: {
    ...season4Archive.mail!,
    selectedId: 'h_xuyan_1999',
    items: [
      {
        id: 'h_xuyan_1999',
        from: '许言 (零点自习室)',
        fromAddr: 'node02_archive@163.example',
        to: '顾明 <guming_his@dh-hosp.example>',
        subject: '【转发】1999年旧病案库接入 10.14 专线的院务回执',
        date: '2009-03-12 03:07',
        unread: true,
        eerie: true,
        body: [
          '顾明：2006 年在东河吧 6 楼贴出星河网吧上机日志的省城 IP，就是我。当年我刚上大二不敢露面，现在我和周宇已经回到东河。',
          '下面是我从广电塔加密硬盘里解出来的 1999 年 3 月 14 日院务回执：当晚东河邮电局沈工亲自把老楼地下室 17 号机接进 10.14 环网，作为生物档案冷备节点 NODE-05！',
          '千万核对那份病历里的家属签字和急诊来源，别让系统删掉！'
        ]
      },
      ...season4Archive.mail!.items
    ]
  }
}

export const ep14Show: Show = {
  assets: ep14Assets,
  initial: {
    clock: '03:06',
    date: '2009年03月12日 星期四',
    windows: ['player', 'qq', 'his'],
    playing: true,
    friend: 'xuyan',
    page: 'tianya',
    messages: [],
    notepadFile: ep14Assets.notepad!.file,
    notepadText: ep14Assets.notepad!.initial
  },
  scenes: [
    {
      title: '十年倒错',
      duration: 10000,
      actions: [
        ['titlecard', { date: '2009-03-12  03:06', title: '这份病历的出生日期，比死亡日期整整晚了十年', subtitle: '第四季 EP14 · DH-1999-0314-00' }],
        ['wait', 1950],
        ['sound', 'beeper'],
        ['titlecard', null],
        ['wait', 260],
        ['hisSelect', 'rec_1999'],
        ['move', '#his-detail', 580, 0.5, 0.45],
        ['focus', '#his-detail', 1.48, 760, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 2600],
        ['reset', 620]
      ]
    },
    {
      title: '许言的坦白',
      duration: 9500,
      actions: [
        ['alert', { from: 'xuyan', time: '03:07', text: '顾明！2006 年在东河吧 6 楼匿名上传星河网吧日志的省城 IP，就是我。' }],
        ['wait', 560],
        ['move', '#tray-qq', 560],
        ['click'],
        ['chat', 'xuyan'],
        ['shake', 320],
        ['wait', 620],
        ['message', { from: 'xuyan', time: '03:07', text: '当年我不敢露面，这次绝不退缩。快开 Foxmail，我把 1999 年的专线回执转给你了！' }],
        ['focus', '#chat', 1.42, 680, 'slow'],
        ['wait', 1800],
        ['reset', 540]
      ]
    },
    {
      title: 'Foxmail 密件',
      duration: 10500,
      actions: [
        ['open', 'mail'],
        ['mailSelect', 'h_xuyan_1999'],
        ['sound', 'dialup'],
        ['focus', '#mail', 1.32, 680, 'out'],
        ['wait', 2400],
        ['move', '#mail-preview', 580, 0.46, 0.58],
        ['sound', 'heartbeat'],
        ['wait', 3200],
        ['reset', 580]
      ]
    },
    {
      title: '自写交班本',
      duration: 10500,
      actions: [
        ['move', '#shortcut-notepad', 540],
        ['click', 'double'],
        ['open', 'notepad'],
        ['blackout', true],
        ['sound', 'printer'],
        ['wait', 260],
        ['blackout', false],
        ['focus', '#notepad', 1.46, 660, 'out'],
        ['notepadType', '\n[1999-03-14 03:14] 急诊 120 自东河老火车站 K314 次列车抬入。\n', 68],
        ['wait', 420],
        ['notepadType', '[1999-03-14 03:14] 随身磁带一盘，标签：末班车；家属签字：沈砚。\n', 68],
        ['sound', 'heartbeat'],
        ['wait', 1100],
        ['reset', 560]
      ]
    },
    {
      title: '同步层的反抗',
      duration: 10000,
      actions: [
        ['chat', 'luchen'],
        ['message', { from: 'luchen', time: '03:13', text: '顾明！林默、苏禾和我在 03:14 里抢到三秒带宽——别信假提示，去查老火车站 K314！' }],
        ['wait', 620],
        ['move', '#draft', 460, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.82, 620],
        ['type', [
          { spell: 'lu', words: ['陆', '路', '录'] },
          { spell: 'chen', words: ['沉', '陈', '晨'] },
          { spell: 'hai', words: ['还', '海', '害'] },
          { spell: 'zai', words: ['在', '再', '载'], hold: 200 },
          { pause: 280 },
          { erase: 4 },
          { pause: 180 },
          { literal: 'K314' }
        ]],
        ['hijack', '#send', 500],
        ['click'],
        ['send'],
        ['reset', 480],
        ['clock', '03:14'],
        ['sound', 'knock']
      ]
    },
    {
      title: '停搏长音',
      duration: 9500,
      actions: [
        ['tape', true],
        ['glitch', 2],
        ['av', {
          title: '瑞星杀毒软件 2009 - 同步层争抢告警',
          level: '历史病案只读保护触发',
          threat: 'HIS.Record.Tamper0314',
          file: 'C:\\HIS_ARCHIVE\\K314_1999.DAT',
          detail: '检测到 03:14 同步层反向写入，已强制遮蔽患者全名。'
        }],
        ['wait', 680],
        ['glitch', 3],
        ['blackout', true],
        ['sound', 'beeper'],
        ['glitch', 0],
        ['wait', 420],
        ['blackout', false],
        ['bsod', {
          code: '0x00000314 (0x19990314, 0x20090314, 0x00000314, 0x00000005)',
          file: 'HIS_NODE05.SYS',
          lines: [
            '1999-03-14 原始急诊病案已触发只读保护，禁止读取患者全名。',
            '来源记录已指向下一节点：东河老火车站 K314 次末班车。'
          ]
        }],
        ['wait', 2500],
        ['titlecard', {
          date: '2009-03-12  03:14',
          title: '1999 年那个被从 K314 次列车抬进抢救室的人，到底姓什么？',
          subtitle: '第四季 EP14 完 · 下集《EP15 17 号停尸柜的广播》'
        }],
        ['wait', 2400]
      ]
    }
  ]
}

export const ep14: Episode = {
  id: 'ep14',
  code: 'EP14',
  season: 4,
  seasonTitle: '市医院旧病案库',
  era: '2009',
  title: '出生晚于死亡的病历',
  tagline: '许言坦白省城IP · Foxmail 6.5 密件 · 沈砚签字与 K314 线索 · 同步层逆向反抗',
  aliases: ['s4e02'],
  show: ep14Show
}
