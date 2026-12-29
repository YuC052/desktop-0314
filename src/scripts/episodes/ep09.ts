import type { Episode, Props, Show } from '../../engine/types'
import { season3Archive } from '../season3'

const ep09Assets: Props = {
  ...season3Archive,
  track: {
    name: '末班车 (2004 东河二中试音带).mp3',
    length: 204,
    lyrics: [
      [0, '末班车 · FM 93.14'],
      [7, '周宇 听得见吗'],
      [14, '你借我的白耳机 还在桌角'],
      [22, '星河网吧拆平了'],
      [29, '陆沉 别回头看导播玻璃'],
      [36, '话筒灯还亮着'],
      [44, '314 个人 都在听你喘气'],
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
        ['titlecard', { date: '2008-10-16  03:08', title: '2008 年夜班主播陆沉，直播间连进了第 17 位听众', subtitle: '第三季 EP09 · FM 93.14《末班车夜话》' }],
        ['wait', 1950],
        ['sound', 'radio'],
        ['titlecard', null],
        ['wait', 320],
        ['radioState', { listeners: 17, live: true }],
        ['radioPost', {
          author: '风过无痕',
          time: '03:14',
          song: '末班车 (2004试音带)',
          text: '帮我告诉周宇，星河网吧拆了，我怎么还在后门？',
          eerie: true
        }],
        ['move', '#radio-post-1', 640, 0.88, 0.78],
        ['focus', '#radio-post-1', 1.49, 820, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 2200],
        ['reset', 620]
      ]
    },
    {
      title: '周宇来信',
      duration: 10000,
      actions: [
        ['move', '#shortcut-mail', 560],
        ['click', 'double'],
        ['open', 'mail'],
        ['mailReceive', {
          id: 'r_zhouyu',
          from: '听雨 (周宇)',
          fromAddr: 'tingyu4021@dh-mail.example',
          to: '夜班DJ阿沉 <dj_chen@fm9314.dh-radio.example>',
          subject: '主播，快停下这首《末班车》',
          date: '2008-10-16 03:10',
          unread: true,
          eerie: true,
          attachment: 'CAM_STUDIO_17.JPG (演播室抓拍)',
          openApp: 'viewer',
          body: [
            '阿沉你好，我是周宇。失踪两年的林默，刚才在你直播底噪里喊我名字。',
            '他走前管我借的那副白耳机，当年留在网吧没带走。',
            '我加你 QQ 了。你导播窗外面，是不是站着人？'
          ]
        }],
        ['mailSelect', 'r_zhouyu'],
        ['focus', '#mail', 1.32, 700, 'out'],
        ['sound', 'heartbeat'],
        ['wait', 3800],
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
      title: '底噪里的声音',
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
      duration: 10500,
      actions: [
        ['open', 'ie'],
        ['radioState', { listeners: 314, live: true }],
        ['radioPost', {
          author: '白鸽不回信',
          time: '03:13',
          text: '下一首，轮到话筒前的人点了。',
          eerie: true
        }],
        ['wait', 900],
        ['chat', 'rain'],
        ['message', { from: 'rain', time: '03:13', text: '阿沉，快把麦关了！底噪里有人贴着话筒喘气。' }],
        ['wait', 1100],
        ['move', '#draft', 460, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.82, 620],
        ['type', [
          { spell: 'wo', words: ['我', '握', '窝'] },
          { spell: 'zhe', words: ['这', '着', '折'] },
          { spell: 'jiu', words: ['就', '旧', '九'] },
          { spell: 'guan', words: ['关', '管', '观'], hold: 200 }
        ]],
        ['move', '#send', 420],
        ['click'],
        ['send'],
        ['reset', 500]
      ]
    },
    {
      title: '关不掉的麦',
      duration: 10000,
      actions: [
        ['open', 'ie'],
        ['focus', '#radio-mic', 2.45, 450],
        ['move', '#radio-mic', 500],
        ['click'],
        ['radioState', { micMuted: true, listeners: 314 }],
        ['play', false],
        ['clock', '03:14'],
        ['wait', 950],
        ['radioPost', {
          author: '寂寞沙洲冷',
          time: '03:14',
          text: '阿沉，你能不能离话筒远点？我这儿全是你喘气的声儿。',
          eerie: true
        }],
        ['move', '#radio-post-1', 560, 0.88, 0.78],
        ['focus', '#radio-post-1', 1.49, 760, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 3600]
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
  tagline: '午夜电台直播页 · 林默点歌 · 周宇来信 · 导播玻璃人影 · 静音后的喘气声',
  aliases: ['s3e01'],
  show: ep09Show
}
