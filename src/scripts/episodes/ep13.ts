import type { Episode, Props, Show } from '../../engine/types'
import { season4Archive } from '../season4'

const ep13Assets: Props = {
  ...season4Archive,
  his: {
    ...season4Archive.his!,
    records: [season4Archive.his!.records[0]],
    selectedId: 'rec_norm'
  }
}

export const ep13Show: Show = {
  assets: ep13Assets,
  initial: {
    clock: '03:08',
    date: '2009年03月11日 星期三',
    windows: ['player', 'qq', 'ie'],
    playing: true,
    friend: 'rain',
    page: 'tianya',
    messages: [],
    notepadFile: ep13Assets.notepad!.file,
    notepadText: ep13Assets.notepad!.initial
  },
  scenes: [
    {
      title: '莲蓬鬼话',
      duration: 10000,
      actions: [
        ['titlecard', { date: '2009-03-11  03:08', title: '我叫顾明，三季以来一直在好友列表里挂机的“寂寞沙洲冷”', subtitle: '第四季 EP13 · 东河市人民医院旧病案库' }],
        ['wait', 1950],
        ['sound', 'noise'],
        ['titlecard', null],
        ['wait', 260],
        ['move', '#ty-photo', 560, 0.52, 0.48],
        ['wait', 520],
        ['scroll', 290, 620],
        ['move', '#ty-post-3 .ty-date', 560, 0.86, 0.72],
        ['focus', '#ty-post-3', 1.62, 820, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 1600],
        ['reset', 620]
      ]
    },
    {
      title: '17 号检索机',
      duration: 10500,
      actions: [
        ['move', '#shortcut-his', 560],
        ['click', 'double'],
        ['open', 'his'],
        ['focus', '#his', 1.32, 660, 'out'],
        ['wait', 360],
        ['hisQuery', '1999-03-14', 66],
        ['wait', 340],
        ['hisAdd', season4Archive.his!.records[1]],
        ['glitch', 1],
        ['wait', 260],
        ['glitch', 0],
        ['sound', 'heartbeat'],
        ['wait', 2400],
        ['reset', 560]
      ]
    },
    {
      title: '工牌与门玻璃',
      duration: 10500,
      actions: [
        ['move', '#his-evidence-btn', 580],
        ['click'],
        ['open', 'viewer'],
        ['wait', 320],
        ['move', '#photo-image', 520, 0.77, 0.87],
        ['click'],
        ['zoom', 3.1, 0.77, 0.87, 780],
        ['wait', 1200],
        ['move', '#photo-image', 520, 0.17, 0.39],
        ['zoom', 3.4, 0.17, 0.39, 860],
        ['sound', 'beeper'],
        ['glitch', 1],
        ['wait', 280],
        ['glitch', 0],
        ['wait', 2200],
        ['close', 'viewer']
      ]
    },
    {
      title: '老同学找上门',
      duration: 9000,
      actions: [
        ['alert', { from: 'rain', time: '03:11', text: '顾明！我是二中老同学周宇！别碰 17 号检索机，我和许言正在赶来市医院！' }],
        ['wait', 560],
        ['move', '#tray-qq', 580],
        ['click'],
        ['chat', 'rain'],
        ['shake', 320],
        ['wait', 640],
        ['message', { from: 'rain', time: '03:11', text: '陆沉的广电工牌怎么会在医院地下室？你先别开门！' }],
        ['wait', 820],
        ['move', '#friend-ip', 560],
        ['ip', true],
        ['focus', '#chat', 1.44, 700, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 1650],
        ['ip', false],
        ['reset', 540]
      ]
    },
    {
      title: '删字改诊',
      duration: 10500,
      actions: [
        ['move', '#draft', 480, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.82, 640],
        ['type', [
          { spell: 'wo', words: ['我', '握', '卧'] },
          { spell: 'ma', words: ['马', '吗', '妈'] },
          { spell: 'shang', words: ['上', '伤', '商'] },
          { spell: 'zou', words: ['走', '奏', '骤'], hold: 220 },
          { pause: 340 },
          { erase: 4 },
          { pause: 200 },
          { spell: 'wo', words: ['我', '握', '卧'] },
          { spell: 'zai', words: ['在', '再', '载'] },
          { literal: '17' },
          { spell: 'hao', words: ['号', '好', '耗'] },
          { spell: 'chuang', words: ['床', '窗', '闯'], hold: 200 }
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
      title: '病案入库',
      duration: 9500,
      actions: [
        ['tape', true],
        ['open', 'his'],
        ['hisAdd', {
          id: 'rec_guming',
          caseNo: 'DH-2009-0311-17',
          patient: '顾明',
          gender: '男',
          birthDate: '1985-04-09',
          admitDate: '2009-03-11 03:14',
          department: '地下旧病案库',
          status: 'NODE-05 锁定',
          doctor: '系统自动建档',
          guardian: 'NODE-01 (1999-03-14)',
          items: '信息科工牌、数码相机一台',
          eerie: true,
          notes: ['2009-03-11 03:14 终端已锁定，绿铁门外走廊检测到心率信号。']
        }],
        ['glitch', 2],
        ['av', {
          title: '瑞星杀毒软件 2009 - 内网病案入侵警报',
          level: 'NODE-05 病案强行写入',
          threat: 'Hospital.HIS.Node05',
          file: 'C:\\HIS_ARCHIVE\\DH19990314.DBF',
          detail: '警告：未知远端进程正在为当前操作员自动建立住院病案。'
        }],
        ['wait', 720],
        ['glitch', 3],
        ['blackout', true],
        ['sound', 'beeper'],
        ['glitch', 0],
        ['wait', 420],
        ['sound', 'knock'],
        ['wait', 360],
        ['titlecard', {
          date: '2009-03-11  03:14',
          title: '一张 2008 年失踪主播的工牌，怎么会封在 1999 年的牛皮纸病案袋里？',
          subtitle: '第四季 EP13 完 · 下集《EP14 出生晚于死亡的病历》'
        }],
        ['wait', 2800]
      ]
    }
  ]
}

export const ep13: Episode = {
  id: 'ep13',
  code: 'EP13',
  season: 4,
  seasonTitle: '市医院旧病案库',
  era: '2009',
  title: '病案袋里的广电工牌',
  tagline: '寂寞沙洲冷真身揭晓 · 天涯莲蓬鬼话 · HIS 病案检索终端 · 工牌与门玻璃人影',
  aliases: ['s4e01'],
  show: ep13Show
}
