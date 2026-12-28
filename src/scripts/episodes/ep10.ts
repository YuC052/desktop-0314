import type { Episode, Props, Show } from '../../engine/types'
import { season3Archive } from '../season3'

const ep10Assets: Props = {
  ...season3Archive,
  mail: {
    account: 'dj_chen@fm9314.dh-radio.example',
    folder: '听众投稿箱',
    selectedId: 'r_node02',
    items: [
      {
        id: 'r_node02',
        from: '匿名线人 (NODE-02)',
        fromAddr: 'node02_archive@163.example',
        to: '陆沉; 周宇',
        subject: '【切勿挂载】前台那块 2004 年旧硬盘来自东河二中三号机房！',
        date: '2008-10-17 03:07',
        unread: true,
        eerie: true,
        body: [
          '陆主播、周宇：你们终于连上线了。我追查这套系统已经整整四年。',
          '2004 年东河二中三号机房和 2006 年星河网吧，用的都是同一份 FERRY_0314 硬盘镜像。四年前我也丢了一个同学，叫苏禾——昨晚电台放的《末班车》就是她录的试音带！',
          '千万别把那块 IDE 硬盘挂在直播间主机上，它会把 02、03、04 三个节点直接并网！'
        ]
      },
      ...season3Archive.mail!.items
    ]
  }
}

export const ep10Show: Show = {
  assets: ep10Assets,
  initial: {
    clock: '03:06',
    date: '2008年10月17日 星期五',
    windows: ['player', 'qq', 'ie'],
    playing: true,
    friend: 'rain',
    page: 'radio',
    messages: [],
    notepadFile: ep10Assets.notepad!.file,
    notepadText: ep10Assets.notepad!.initial
  },
  scenes: [
    {
      title: '两年后的周宇',
      duration: 10000,
      actions: [
        ['titlecard', { date: '2008-10-17  03:06', title: '电台前台收到一块 2004 年旧硬盘，贴着“二中三号机房 17 号机”', subtitle: '第三季 EP10 · 跨季幸存者连线' }],
        ['wait', 1950],
        ['sound', 'noise'],
        ['titlecard', null],
        ['wait', 280],
        ['alert', { from: 'rain', time: '03:06', text: '阿沉，星河网吧今年春天拆平了，可昨晚我真的听见林默在你直播间说话了。' }],
        ['wait', 620],
        ['move', '#tray-qq', 600],
        ['click'],
        ['chat', 'rain'],
        ['shake', 340],
        ['wait', 720],
        ['message', { from: 'rain', time: '03:07', text: '前台寄给你的那块旧硬盘，是不是跟 2004 年的东河二中有关？' }],
        ['focus', '#chat', 1.42, 720, 'slow'],
        ['wait', 1450],
        ['reset', 560]
      ]
    },
    {
      title: '线人 NODE-02',
      duration: 10500,
      actions: [
        ['open', 'mail'],
        ['mailSelect', 'r_node02'],
        ['sound', 'dialup'],
        ['focus', '#mail', 1.34, 720, 'out'],
        ['wait', 2800],
        ['move', '#mail-preview', 600, 0.45, 0.56],
        ['sound', 'heartbeat'],
        ['wait', 3200],
        ['reset', 600]
      ]
    },
    {
      title: '幽灵局域网',
      duration: 10000,
      actions: [
        ['sound', 'noise'],
        ['glitch', 1],
        ['open', 'lan'],
        ['wait', 280],
        ['glitch', 0],
        ['focus', '#lan', 1.44, 680, 'out'],
        ['wait', 420],
        ['lanMsg', { fromHost: 'LAB3-17 (2004)', fromIp: '10.14.0.17', time: '03:11', text: '【苏禾】：这台直播间电脑也接上 10.14 环网了。', eerie: true }],
        ['wait', 1450],
        ['lanMsg', { fromHost: 'XINGHE-17 (2006)', fromIp: '192.168.0.17', time: '03:12', text: '【林默】：有人在听吗？我在这里遇见一个拿着磁带的女生。', eerie: true }],
        ['sound', 'heartbeat'],
        ['wait', 2100],
        ['reset', 620]
      ]
    },
    {
      title: '两个声音相遇',
      duration: 10500,
      actions: [
        ['move', '#shortcut-notepad', 560],
        ['click', 'double'],
        ['open', 'notepad'],
        ['blackout', true],
        ['sound', 'radio'],
        ['wait', 260],
        ['blackout', false],
        ['focus', '#notepad', 1.46, 680, 'out'],
        ['notepadType', '\n[03:13 苏禾] 你也是从 17 号机进来的吗？\n', 72],
        ['wait', 460],
        ['notepadType', '[03:13 林默] 是。为什么这里一直不下雨，也不天亮？\n', 72],
        ['sound', 'heartbeat'],
        ['wait', 1350],
        ['reset', 580]
      ]
    },
    {
      title: '夺权并网',
      duration: 9500,
      actions: [
        ['chat', 'xuyan'],
        ['message', { from: 'xuyan', time: '03:13', text: '陆沉，快拔掉硬盘数据线！三个节点快连成环了！' }],
        ['wait', 620],
        ['move', '#draft', 480, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.82, 640],
        ['type', [
          { spell: 'ni', words: ['你', '尼', '拟'] },
          { spell: 'shi', words: ['是', '时', '事'] },
          { spell: 'shui', words: ['谁', '水', '睡'], hold: 240 },
          { pause: 340 },
          { erase: 3 },
          { pause: 200 },
          { spell: 'yi', words: ['已', '以', '一'] },
          { spell: 'lian', words: ['连', '联', '脸'] },
          { spell: 'tong', words: ['通', '同', '痛'], hold: 220 }
        ]],
        ['hijack', '#send', 520],
        ['click'],
        ['send'],
        ['reset', 500],
        ['clock', '03:14'],
        ['sound', 'knock']
      ]
    },
    {
      title: '三节点共振',
      duration: 9500,
      actions: [
        ['tape', true],
        ['glitch', 2],
        ['av', {
          title: '瑞星杀毒软件 2008 - 环网并网警报',
          level: '三节点频谱同步完成',
          threat: 'Ferry.Sync.3Nodes',
          file: 'C:\\FERRY\\NODE02_03_04.BIN',
          detail: '2004/2006/2008 三个 17 号机位已共享同一音频通道。'
        }],
        ['wait', 720],
        ['glitch', 3],
        ['blackout', true],
        ['sound', 'noise'],
        ['glitch', 0],
        ['wait', 420],
        ['blackout', false],
        ['bsod', {
          code: '0x00000314 (0x00000002, 0x00000003, 0x00000004, 0x20081017)',
          file: 'FM9314_TX.SYS',
          lines: [
            '节点 #02（二中）、#03（星河）、#04（电台）已完成镜像并网。',
            '检测到节点 #01（1999 旧邮电局）正在下发完整节点清单。'
          ]
        }],
        ['wait', 2600],
        ['titlecard', {
          date: '2008-10-17  03:14',
          title: '失踪的人没有消失，他们一直在同一个凌晨三点十四分里等着彼此。',
          subtitle: '第三季 EP10 完 · 下集《EP11 七个节点》'
        }],
        ['wait', 2400]
      ]
    }
  ]
}

export const ep10: Episode = {
  id: 'ep10',
  code: 'EP10',
  season: 3,
  seasonTitle: 'FM 93.14 午夜电台',
  era: '2008',
  title: '寄给电台的旧硬盘',
  tagline: '周宇×许言跨季联动 · 幽灵飞鸽 · 林默与苏禾在03:14相遇',
  aliases: ['s3e02'],
  show: ep10Show
}
