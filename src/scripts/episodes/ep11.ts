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
        ['titlecard', { date: '2008-10-18  03:07', title: '我们反查了 10.14 环网的总表，结果吐出了七个东河地址', subtitle: '第三季 EP11 · 渡口环网全图曝光' }],
        ['wait', 1900],
        ['sound', 'noise'],
        ['titlecard', null],
        ['wait', 240],
        ['alert', { from: 'xuyan', time: '03:07', text: '陆沉，我就是 NODE-02，我叫许言，2004 年东河二中的学生。' }],
        ['wait', 560],
        ['move', '#tray-qq', 580],
        ['click'],
        ['chat', 'xuyan'],
        ['shake', 320],
        ['wait', 620],
        ['message', { from: 'xuyan', time: '03:08', text: '你现在打开 cmd 查 C:\\FERRY\\nodes.ini，陈老师藏的七节点总表在里面！' }],
        ['wait', 1900]
      ]
    },
    {
      title: '七节点总表',
      duration: 12000,
      actions: [
        ['open', 'cmd'],
        ['focus', '#cmd', 1.44, 660, 'out'],
        ['cmdType', 'type C:\\FERRY\\nodes.ini\n', 50],
        ['wait', 280],
        ['cmdLine', '\n[DONGHE FERRYMAN RING :: 7 NODES]\n'],
        ['wait', 320],
        ['cmdLine', '01 东河旧邮电局交换机房  [1999 ACTIVE]\n'],
        ['wait', 340],
        ['cmdLine', '02 东河二中三号微机室    [2004 SEALED]\n'],
        ['wait', 340],
        ['cmdLine', '03 东街星河网吧17号机    [2006 DEMOLISHED]\n'],
        ['wait', 340],
        ['cmdLine', '04 东河广电塔午夜直播间  [2008 LIVE]\n'],
        ['wait', 380],
        ['cmdLine', '05 东河市人民医院旧病案库 [STANDBY]\n'],
        ['wait', 380],
        ['cmdLine', '06 东河老火车站调度终端  [STANDBY]\n'],
        ['wait', 380],
        ['cmdLine', '07 [权限不足 · 东河市外]  [UNKNOWN]\n'],
        ['sound', 'heartbeat'],
        ['wait', 2600],
        ['reset', 600]
      ]
    },
    {
      title: '来自2009的自己',
      duration: 10000,
      actions: [
        ['open', 'ie'],
        ['radioState', { listeners: 17, live: true }],
        ['radioPost', {
          author: '夜班DJ阿沉 (未来缓存)',
          time: '2009-03-14 03:14',
          text: '如果谁在市医院旧病案库捡到我的广电工牌，千万别开 17 号检索机！',
          eerie: true
        }],
        ['move', '#radio-post-1', 600, 0.88, 0.78],
        ['focus', '#radio-post-1', 1.72, 820, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 2900],
        ['reset', 620]
      ]
    },
    {
      title: '沈砚的实时邮件',
      duration: 10500,
      actions: [
        ['open', 'mail'],
        ['mailReceive', {
          id: 'r_shen_live',
          from: '沈砚 (NODE-01)',
          fromAddr: 'shenyan@dhpost.example',
          to: '许言; 周宇; 陆沉',
          subject: '【NODE-01】停止追踪，渡口还没到收班的时候',
          date: '2008-10-18 03:12',
          unread: true,
          eerie: true,
          body: [
            '许言、周宇、陆沉：',
            '你们查得太近了。你们真以为 1999 年建这套环网，只是为了吓唬几个熬夜的人？',
            '顺便说一句——陆沉，别急着给许言转发邮件，先看看你背后导播窗的玻璃。'
          ]
        }],
        ['mailSelect', 'r_shen_live'],
        ['sound', 'dialup'],
        ['focus', '#mail', 1.34, 720, 'out'],
        ['sound', 'heartbeat'],
        ['wait', 3600],
        ['reset', 620]
      ]
    },
    {
      title: '最后转发',
      duration: 9500,
      actions: [
        ['chat', 'rain'],
        ['move', '#draft', 480, 0.15, 0.31],
        ['click'],
        ['focus', '#draft', 1.82, 640],
        ['type', [
          { spell: 'kuai', words: ['快', '块', '筷'] },
          { spell: 'lai', words: ['来', '赖', '莱'] },
          { spell: 'dian', words: ['电', '点', '店'] },
          { spell: 'tai', words: ['台', '太', '抬'], hold: 220 },
          { pause: 340 },
          { erase: 4 },
          { pause: 200 },
          { spell: 'bie', words: ['别', '憋', '瘪'] },
          { spell: 'lai', words: ['来', '赖', '莱'] },
          { spell: 'zhe', words: ['这', '着', '折'], hold: 200 }
        ]],
        ['hijack', '#send', 520],
        ['click'],
        ['send'],
        ['reset', 480],
        ['clock', '03:14'],
        ['sound', 'knock']
      ]
    },
    {
      title: '第四盏灯亮了',
      duration: 9000,
      actions: [
        ['tape', true],
        ['glitch', 2],
        ['av', {
          title: '瑞星杀毒软件 2008 - 零号节点强制接管',
          level: 'NODE-01 远程覆写',
          threat: 'Node01.Remote.Override',
          file: 'C:\\FERRY\\nodes.ini',
          detail: '警告：节点 #04 已完成登记，正在切断广电老楼电源。'
        }],
        ['wait', 620],
        ['blackout', true],
        ['sound', 'noise'],
        ['glitch', 0],
        ['wait', 860],
        ['sound', 'knock'],
        ['wait', 520],
        ['blackout', false],
        ['bsod', {
          code: '0x00000314 (0x00000001, 0x00000004, 0x00000005, 0x20081018)',
          file: 'RING_7NODES.SYS',
          lines: [
            '东河环网七节点点亮进度：4 / 7。',
            '节点 #04（夜班DJ阿沉）已并入 03:14 同步层。'
          ]
        }],
        ['wait', 2100],
        ['titlecard', {
          date: '2008-10-18  03:14',
          title: '七个节点已经亮了四个。下一封来信，会寄自哪里？',
          subtitle: '第三季 EP11 完 · 下集季终《EP12 凌晨三点十四分的直播间》'
        }],
        ['wait', 2200]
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
  tagline: '许言现身 · 七节点总表 · 2009未来留言 · 沈砚首次来信',
  aliases: ['s3e03'],
  show: ep11Show
}
