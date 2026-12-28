import type { Episode, Props, Show } from '../../engine/types'
import { season3Archive } from '../season3'

const ep09Assets: Props = {
  ...season3Archive,
  track: {
    name: '末班车 (2004 东河二中试音母带).mp3',
    length: 204,
    lyrics: [
      [0, '末班车 · FM 93.14 匿名点歌'],
      [6, '穿过东街最后一盏灯'],
      [12, '星河网吧已经拆成平地'],
      [18, '2004 年的广播 还在四楼空转'],
      [24, '2006 年的后门 从来没关上'],
      [30.5, '陆沉 你听见我们的声音了吗'],
      [33.5, '别看导播室隔音玻璃外面'],
      [37, '第 17 位听众 就在门外站着'],
      [44, '314 个人正在听你呼吸'],
      [53, '⋯ ⋯']
    ]
  }
}

export const ep09Show: Show = {
  assets: ep09Assets,
  initial: {
    clock: '03:08',
    date: '2008年10月16日 星期四',
    windows: ['player', 'qq', 'ie'],
    playing: true,
    friend: 'rain',
    page: 'radio',
    messages: [],
    notepadFile: ep09Assets.notepad!.file,
    notepadText: ep09Assets.notepad!.initial
  },
  scenes: [
    {
      title: '第 17 位听众',
      duration: 10000,
      actions: [
        ['titlecard', { date: '2008-10-16  03:08', title: '凌晨三点只有 16 个听众的午夜电台，连进了第 17 个人', subtitle: '第三季 EP09 · FM 93.14《末班车夜话》' }],
        ['wait', 1950],
        ['sound', 'radio'],
        ['titlecard', null],
        ['wait', 320],
        ['radioState', { listeners: 17, live: true }],
        ['radioPost', {
          author: '风过无痕 (NODE-03)',
          time: '03:14',
          song: '末班车 (2004试音带)',
          text: '帮我告诉周宇，星河网吧拆了，可我还在后门。',
          eerie: true
        }],
        ['move', '#radio-post-1', 640, 0.88, 0.78],
        ['focus', '#radio-post-1', 1.72, 820, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 1800],
        ['reset', 620]
      ]
    },
    {
      title: '周宇来信',
      duration: 10500,
      actions: [
        ['move', '#shortcut-mail', 560],
        ['click', 'double'],
        ['open', 'mail'],
        ['mailReceive', {
          id: 'r_zhouyu',
          from: '听雨 (周宇)',
          fromAddr: 'tingyu4021@dh-mail.example',
          to: '夜班DJ阿沉 <dj_chen@fm9314.dh-radio.example>',
          subject: '【急】主播请立刻停播这首《末班车》！',
          date: '2008-10-16 03:10',
          unread: true,
          eerie: true,
          attachment: 'CAM_STUDIO_17.JPG (演播室抓拍)',
          openApp: 'viewer',
          body: [
            '阿沉你好，我叫周宇。两年前我最好的朋友林默在星河网吧 17 号机失踪，今晚你直播间播的那盘试音带底噪里，有他喊我名字的声音！',
            '我查过那首歌的来源，它最早是 2004 年东河二中流出来的。请立刻加我 QQ 402178691，另外——你导播窗外是不是站着人？'
          ]
        }],
        ['mailSelect', 'r_zhouyu'],
        ['focus', '#mail', 1.32, 700, 'out'],
        ['sound', 'heartbeat'],
        ['wait', 3400],
        ['reset', 560]
      ]
    },
    {
      title: '导播玻璃外的人',
      duration: 10000,
      actions: [
        ['open', 'ie'],
        ['move', '#radio-photo', 600],
        ['click', 'double'],
        ['open', 'viewer'],
        ['wait', 360],
        ['move', '#photo-image', 600, 0.27, 0.38],
        ['click'],
        ['zoom', 3.2, 0.27, 0.38, 860],
        ['sound', 'heartbeat'],
        ['glitch', 1],
        ['wait', 320],
        ['glitch', 0],
        ['wait', 2600],
        ['close', 'viewer']
      ]
    },
    {
      title: '双声道歌词',
      duration: 9500,
      actions: [
        ['open', 'player'],
        ['move', '#player', 580],
        ['focus', '#player', 2.08, 720, 'slow'],
        ['sound', 'radio'],
        ['wait', 2350],
        ['wait', 2250],
        ['tape', true],
        ['glitch', 2],
        ['wait', 360],
        ['glitch', 0],
        ['wait', 1100],
        ['reset', 620]
      ]
    },
    {
      title: '314 位听众',
      duration: 11000,
      actions: [
        ['open', 'ie'],
        ['radioState', { listeners: 314, live: true }],
        ['radioPost', {
          author: '白鸽不回信 (NODE-02)',
          time: '03:14',
          text: '下一位点歌的，是现在坐在话筒前的人。',
          eerie: true
        }],
        ['wait', 720],
        ['chat', 'rain'],
        ['move', '#draft', 480, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.82, 660],
        ['type', [
          { spell: 'ni', words: ['你', '尼', '拟'] },
          { spell: 'zai', words: ['在', '再', '载'] },
          { spell: 'na', words: ['哪', '那', '拿'], hold: 240 },
          { pause: 360 },
          { erase: 3 },
          { pause: 220 },
          { spell: 'bie', words: ['别', '憋', '瘪'] },
          { spell: 'guan', words: ['关', '管', '观'] },
          { spell: 'mai', words: ['麦', '卖', '买'], hold: 220 }
        ]],
        ['hijack', '#send', 520],
        ['click'],
        ['send'],
        ['reset', 520],
        ['clock', '03:14'],
        ['sound', 'knock']
      ]
    },
    {
      title: '载波锁频',
      duration: 9000,
      actions: [
        ['glitch', 2],
        ['av', {
          title: '瑞星杀毒软件 2008 - 音频流异常',
          level: '93.14MHz 载波劫持',
          threat: 'Radio.Carrier.9314',
          file: 'C:\\RADIO\\stream_tx.dll',
          detail: '警告：演播室话筒已被 314 个未知节点双向监听。'
        }],
        ['wait', 620],
        ['glitch', 3],
        ['error', 'Windows - 音频设备错误', '声卡静音失败，FM 93.14 正在强制推流。'],
        ['wait', 660],
        ['blackout', true],
        ['sound', 'noise'],
        ['glitch', 0],
        ['wait', 360],
        ['blackout', false],
        ['bsod', {
          code: '0x00000314 (0x20081016, 0x00009314, 0x00000314, 0x00000004)',
          file: 'AUDIO_9314.SYS',
          lines: [
            '节点 #04（东河广电塔演播室）已锁定 93.14 MHz 载波。',
            '当前在线听众：314 人（均来自已封闭历史网段）。'
          ]
        }],
        ['wait', 2350],
        ['titlecard', {
          date: '2008-10-16  03:14',
          title: '直播间明明已经静音了，可那 314 个听众，全都还在听你呼吸。',
          subtitle: '第三季 EP09 完 · 下集《EP10 寄给电台的旧硬盘》'
        }],
        ['wait', 2300]
      ]
    }
  ]
}

export const ep09: Episode = {
  id: 'ep09',
  code: 'EP09',
  season: 3,
  seasonTitle: 'FM 93.14 午夜电台',
  era: '2008',
  title: '93.14 匿名点歌台',
  tagline: '午夜电台直播页 · 林默点歌 · 周宇来信 · 导播玻璃人影',
  aliases: ['s3e01'],
  show: ep09Show
}
