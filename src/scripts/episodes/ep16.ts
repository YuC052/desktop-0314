import type { Episode, Props, Show } from '../../engine/types'
import { season4Archive } from '../season4'

// Season 4 Finale POV shift: Xu Yan & Zhou Yu pull Gu Ming out in time and storm NODE-05 on the 10-year anniversary
const ep16Assets: Props = {
  ...season4Archive,
  me: {
    id: 'me',
    nick: '零点自习室',
    number: '18403142',
    face: 'star',
    signature: '2009-03-14 · 十年了，这次我们一起迎战 03:14。',
    status: '在线',
    ip: '10.14.5.17',
    location: '东河市 人民医院旧病案库 17号机'
  },
  groups: [
    {
      name: '天亮以前调查组',
      friends: [
        {
          id: 'rain',
          nick: '听雨',
          number: '402178691',
          face: 'cat',
          status: '在线',
          signature: '守住东侧铁门，别让沈砚断线！',
          ip: '218.76.41.19',
          location: '东河市 人民医院地下走廊'
        },
        {
          id: 'guming',
          nick: '寂寞沙洲冷',
          number: '311558076',
          face: 'moon',
          status: '在线',
          signature: '侥幸逃出地下室！在消防梯口望风',
          ip: '218.76.92.17',
          location: '东河市 人民医院东侧消防梯'
        },
        {
          id: 'luchen',
          nick: '夜班DJ阿沉',
          number: '80314931',
          face: 'moon',
          status: '离线',
          signature: '2008-10-18 03:14 离线',
          ip: '10.14.4.17',
          location: '东河广电塔 演播室B'
        },
        {
          id: 'linmo',
          nick: '风过无痕',
          number: '37561902',
          face: 'boy',
          status: '离线',
          signature: '2006-08-17 03:14 离线',
          ip: '192.168.0.17',
          location: '东河市 星河网吧 17号机'
        },
        {
          id: 'suhe',
          nick: '白鸽不回信',
          number: '20941703',
          face: 'flower',
          status: '离线',
          signature: '2004-11-14 03:14 离线',
          ip: '10.14.0.17',
          location: '东河二中 三号微机室'
        }
      ]
    }
  ],
  his: {
    ...season4Archive.his!,
    operator: '许言 / 周宇 (紧急接管)',
    initialQuery: '',
    records: [season4Archive.his!.records[1]],
    selectedId: 'rec_1999'
  },
  notepad: {
    file: '十年病案核对单.txt',
    initial:
      '=== 2009-03-14 渡口计划十周年核对 ===\n幸存调查同盟：周宇（听雨）+ 许言（零点自习室）+ 顾明（寂寞沙洲冷）\n已突破节点：02 二中 / 03 星河 / 04 电台 / 05 市医院旧病案库\n目标：查清 DH-1999-0314-00 与 K314 次末班车！\n'
  },
  cmd: {
    initial:
      'Microsoft Windows XP [版本 5.1.2600]\n(C) 版权所有 1985-2001 Microsoft Corp.\n\nC:\\HIS_ARCHIVE\\TEN_YEARS>'
  }
}

export const ep16Show: Show = {
  assets: ep16Assets,
  initial: {
    clock: '03:10',
    date: '2009年03月14日 星期六',
    windows: ['player', 'qq', 'notepad'],
    playing: true,
    friend: 'guming',
    page: 'tianya',
    messages: [],
    notepadFile: ep16Assets.notepad!.file,
    notepadText: ep16Assets.notepad!.initial,
    cmdText: ep16Assets.cmd!.initial
  },
  scenes: [
    {
      title: '十周年夜闯病案库',
      duration: 9500,
      actions: [
        ['titlecard', { date: '2009-03-14  03:10', title: '渡口计划十周年夜。周宇和许言及时拉出顾明，三人正面接管了 17 号检索机', subtitle: '第四季 EP16 · 季终章《1999 年 3 月 14 日的签字》' }],
        ['wait', 1950],
        ['sound', 'noise'],
        ['titlecard', null],
        ['wait', 260],
        ['focus', '#notepad', 1.44, 660, 'out'],
        ['notepadType', '[03:10] 顾明已脱险在走廊外放风，现检索原始隐藏病案 K314。\n', 62],
        ['sound', 'heartbeat'],
        ['wait', 1200],
        ['reset', 540]
      ]
    },
    {
      title: '解密原始签字',
      duration: 10000,
      actions: [
        ['move', '#shortcut-his', 520],
        ['click', 'double'],
        ['open', 'his'],
        ['focus', '#his', 1.32, 620, 'out'],
        ['hisQuery', 'K314', 75],
        ['wait', 320],
        ['hisAdd', {
          id: 'rec_k314_origin',
          caseNo: 'DH-1999-0314-17',
          patient: '沈[██] (K314急诊)',
          gender: '未知',
          birthDate: '2009-03-14',
          admitDate: '1999-03-14 03:14',
          department: '抢救室 → 邮电专线',
          status: '零号冷备启动',
          doctor: '值班医师-吴',
          guardian: '沈砚 (拒绝签发死亡证明)',
          items: 'K314 绿皮车票根、空白磁带《末班车》',
          eerie: true,
          notes: [
            '1999-03-14 03:14：东河老火车站 K314 次夜班列车事故伤员送达抢救室。',
            '【系统隐藏批注】：家属沈砚拒绝签发死亡证明，当夜在旧邮电局强行满负荷回滚渡口计划，试图定格 03:14 前最后一帧记忆！'
          ]
        }],
        ['glitch', 1],
        ['wait', 260],
        ['glitch', 0],
        ['sound', 'heartbeat'],
        ['wait', 2700],
        ['reset', 560]
      ]
    },
    {
      title: '沈砚的正面回复',
      duration: 9500,
      actions: [
        ['open', 'mail'],
        ['mailReceive', {
          id: 'h_shen_10yr',
          from: '沈砚 (NODE-01 · 1999-03-14)',
          fromAddr: 'shenyan@dhpost.example',
          to: '许言; 周宇; 顾明',
          subject: '【十周年】你们终于看到 1999 年那张急诊单了',
          date: '2009-03-14 03:12',
          unread: true,
          eerie: true,
          body: [
            '许言、周宇、顾明：你们居然真的在 03:14 前拉出了第五个操作员。',
            '你们真以为七个节点是诅咒？没有渡口环网，1999 年那趟 K314 次末班车上的人，就再也等不到天亮了。',
            '想把林默、苏禾和陆沉全部带回现实，就拿着病案号，去下一站——东河老火车站调度室。'
          ]
        }],
        ['mailSelect', 'h_shen_10yr'],
        ['sound', 'dialup'],
        ['focus', '#mail', 1.34, 680, 'out'],
        ['sound', 'heartbeat'],
        ['wait', 3500],
        ['reset', 560]
      ]
    },
    {
      title: '铁三角联手接力',
      duration: 9000,
      actions: [
        ['alert', { from: 'guming', time: '03:12', text: '许言、周宇！我把全部病案号拍下来了，陈老师说老火车站旧售票厅还没拆！' }],
        ['wait', 520],
        ['move', '#tray-qq', 540],
        ['click'],
        ['chat', 'guming'],
        ['shake', 300],
        ['wait', 560],
        ['message', { from: 'guming', time: '03:13', text: '不管沈砚想救谁，我们三个人一起去老火车站把大家带回来！' }],
        ['focus', '#chat', 1.42, 660, 'slow'],
        ['wait', 1700],
        ['reset', 520]
      ]
    },
    {
      title: '第六节点唤醒',
      duration: 12500,
      actions: [
        ['open', 'cmd'],
        ['focus', '#cmd', 1.44, 540, 'out'],
        ['cmdLine', '\n[SYNC-OK :: 苏禾 / 林默 / 陆沉] 我们在 K314 站台听见你们了！\n'],
        ['cmdType', '> SYNC NODE-06 [老火车站调度室 :: K314] ... READY\n', 38],
        ['wait', 360],
        ['reset', 420],
        ['open', 'chat'],
        ['move', '#draft', 400, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.82, 520],
        ['type', [
          { spell: 'dai', words: ['带', '待', '代'] },
          { spell: 'ni', words: ['你', '尼', '拟'] },
          { spell: 'men', words: ['们', '门', '闷'] },
          { spell: 'hui', words: ['回', '会', '灰'], hold: 170 },
          { pause: 200 },
          { erase: 4 },
          { pause: 150 },
          { spell: 'xia', words: ['下', '夏', '吓'] },
          { spell: 'yi', words: ['一', '以', '已'] },
          { spell: 'zhan', words: ['站', '战', '占'], hold: 150 },
          { literal: 'K314' }
        ]],
        ['hijack', '#send', 440],
        ['click'],
        ['send'],
        ['reset', 420],
        ['clock', '03:14'],
        ['sound', 'knock']
      ]
    },
    {
      title: '未完待续 · K314',
      duration: 9500,
      actions: [
        ['tape', true],
        ['glitch', 3],
        ['av', {
          title: '瑞星杀毒软件 2009 - 第六节点唤醒通知',
          level: 'NODE-06 列车调度接入',
          threat: 'Ferryman.Node06.K314',
          file: 'C:\\FERRY\\NODE06_STATION.SYS',
          detail: '目标地址：东河老火车站旧售票厅调度终端（K314 次末班车）。'
        }],
        ['wait', 720],
        ['blackout', true],
        ['sound', 'beeper'],
        ['glitch', 0],
        ['wait', 420],
        ['blackout', false],
        ['bsod', {
          code: '0x00000314 (0x19990314, 0x00000005, 0x00000006, 0x20090314)',
          file: 'NODE06_K314_0314.SYS',
          lines: [
            '东河环网 5 / 7 节点已连通，1999-03-14 渡口十周年同步完成。',
            '下一个 03:14 将在东河老火车站旧售票厅调度终端亮屏。'
          ]
        }],
        ['wait', 2500],
        ['titlecard', {
          date: '未完待续  ·  03:14 东河环网档案',
          title: '五个节点已连通，十年前的 K314 正在进站。\n下一站：东河老火车站调度室。',
          subtitle: '第四季 完 · 第五季《NODE-06 · 老火车站调度室》长线连载筹备中'
        }],
        ['wait', 2600]
      ]
    }
  ]
}

export const ep16: Episode = {
  id: 'ep16',
  code: 'EP16',
  season: 4,
  seasonTitle: '市医院旧病案库',
  era: '2009',
  title: '1999 年 3 月 14 日的签字',
  tagline: '第四季终章 · 许言×周宇×顾明铁三角集结 · 渡口十周年真相一角 · 唤醒第五季 K314 火车站',
  aliases: ['s4e04'],
  show: ep16Show
}
