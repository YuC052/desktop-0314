import type { Episode, Show } from '../../engine/types'
import { asProfile } from '../../profiles/characters'
import { createZhouyuProfile } from '../../profiles/zhouyu'
import { buildZhouyuPersonalProps } from '../season5'

/**
 * 第五季 EP20（S05E04）· 《站台尽头》
 * 视角：周宇（听雨）汽车站宿舍家用电脑（雨夜公交站壁纸 + 杂乱桌面 + 「林默发来的」2006-08-17 + QQ 分组幽灵计数）
 * 对应 Codex 第四节示范镜头 + 《代收人》EP20：
 * 1. 翻找白耳机照片，掠过 1999-03-14 车票→停顿→返回→重看（微颤）
 * 2. 新取件号亮起、陈建国领件
 * 3. 箱底铜钥匙「邮电三楼」与斜划痕磁带
 * 4. 飞鸽两人发声 + 黑白双鼠标争夺「确认收齐」
 * 5. 拔开签字板拆成「人到 / 行李到」 + 翻开 17 号转报席纸条（沈砚）
 * 6. 第六盏灯亮、省城异地保管、三声公话截断与宁可走路的最后一句
 */
const zhouyuBase = createZhouyuProfile('2010')
const ep20Assets = buildZhouyuPersonalProps({
  groups: zhouyuBase.groups.map(g =>
    g.name === '调查联系'
      ? {
          ...g,
          friends: [
            ...g.friends,
            asProfile('shenning', {
              id: 'shenning',
              remark: '宁可走路',
              status: '在线',
              signature: '不是一家人，别给我并一张单。'
            })
          ]
        }
      : g
  ),
  station: {
    mode: 'consign',
    title: '远程连接 · 东河老站托运清退台',
    terminal: 'REMOTE -> STATION-06 (10.14.6.17)',
    operator: '周宇 / 许言（远程协同）',
    pickupNo: '2010-1111-0314',
    recipient: '陈建国',
    padDisconnected: false,
    personArrived: false,
    luggageArrived: false,
    consignNote: '1999-03-13 并件单：随车行李一、录音箱一。确认收齐即视同本人领讫。',
    nodesLit: 5,
    destNote: ''
  }
})

export const ep20Show: Show = {
  assets: ep20Assets,
  initial: {
    clock: '03:09',
    date: '2010年11月12日 星期五',
    windows: ['qq'],
    playing: false,
    friend: 'xuyan',
    page: 'news',
    messages: []
  },
  scenes: [
    {
      title: '林默发来的',
      duration: 12000,
      actions: [
        // Establishing Zhou Yu's personal rainy-bus-stop desktop + Xu Yan asking for the white-headphone photo
        ['alert', { from: 'xuyan', time: '03:09', text: '老周，你还留着林默以前发你的照片吗？白耳机那张。' }],
        ['wait', 520],
        ['move', '#tray-qq', 440],
        ['click'],
        ['chat', 'xuyan'],
        ['message', { from: 'me', to: 'xuyan', time: '03:09', text: '等下，我找找。' }],
        ['wait', 520],
        ['move', '#shortcut-linmo-folder', 560],
        ['click', 'double'],
        ['explorerFolder', 'linmo_sent'],
        ['focus', '#explorer', 1.32, 540, 'out'],
        ['move', '#file-lm-earphone', 480],
        ['explorerSelect', 'lm-earphone'],
        ['wait', 420],
        // Passes by an ordinary train ticket photo -> stops -> pulls back -> selects again -> 1999-03-14!
        ['move', '#file-lm-ticket', 520],
        ['explorerSelect', 'lm-ticket'],
        ['wait', 560],
        ['move', '#file-lm-sunset', 340],
        ['wait', 280],
        ['move', '#file-lm-ticket', 420],
        ['explorerSelect', 'lm-ticket'],
        ['focus', '#explorer-details', 1.72, 620, 'slow'],
        ['tremor', 0.65],
        ['wait', 2200],
        ['reset', 480]
      ]
    },
    {
      title: '谁来取',
      duration: 9000,
      actions: [
        ['tremor', 0],
        ['open', 'station'],
        ['clock', '03:10'],
        ['focus', '#station-consign', 1.36, 620, 'out'],
        ['wait', 1500],
        ['chat', 'chen'],
        ['message', { from: 'me', to: 'chen', time: '03:10', text: '陈老师，清退台那个新取件号写着您名字。您当年坐哪一节？' }],
        ['wait', 1350],
        ['message', { from: 'chen', time: '03:11', text: '我没上车。有人不让我跟着。' }],
        ['clock', '03:11'],
        ['focus', '#chat', 1.44, 640, 'slow'],
        ['wait', 2200],
        ['reset', 500]
      ]
    },
    {
      title: '箱底',
      duration: 9000,
      actions: [
        ['viewerMedia', {
          name: '清退扫描_箱底物品.jpg',
          date: '陈建国传自车站扫描台',
          doc: { kind: 'box-key', title: '箱底物品', showTelegraphSlip: false }
        }],
        ['open', 'viewer'],
        ['focus', '#photo-image', 1.48, 680, 'slow'],
        ['sound', 'heartbeat'],
        ['wait', 3600],
        ['move', '#photo-image', 640, 0.28, 0.48],
        ['wait', 1600],
        ['reset', 520]
      ]
    },
    {
      title: '两个人',
      duration: 10500,
      actions: [
        ['open', 'lan'],
        ['clock', '03:12'],
        ['lanHost', { id: 'linmo_06', host: 'XINGHE-17 (2006)', user: '林默（风过无痕）', ip: '192.168.0.17', group: '星河网吧', online: true, eerie: true }],
        ['lanHost', { id: 'suhe_04', host: 'LAB3-17 (2004)', user: '苏禾（白鸽不回信）', ip: '10.14.0.17', group: '二中机房', online: true, eerie: true }],
        ['lanMsg', { fromHost: 'XINGHE-17 (2006)', fromIp: '192.168.0.17', time: '03:12', text: '能告诉我妈一声我到了吗？', eerie: true }],
        ['wait', 1300],
        ['lanMsg', { fromHost: 'LAB3-17 (2004)', fromIp: '10.14.0.17', time: '03:12', text: '先问他到哪儿了。', eerie: true }],
        ['wait', 1400],
        // True control struggle: white hand pulls back to Unplug Pad while black arrow forces Confirm All.
        ['open', 'station'],
        ['focus', '#station-consign', 1.48, 520, 'out'],
        ['move', '#station-unplug-pad', 420],
        ['wait', 260],
        ['hijack', '#station-confirm-all', 2400],
        ['sound', 'disconnect'],
        ['stationUpdate', { padDisconnected: true, consignNote: '许言已拔开签字板接头 · 状态停留在「缺经办人」' }],
        ['wait', 1100],
        ['reset', 480]
      ]
    },
    {
      title: '另一个座',
      duration: 10000,
      actions: [
        ['stationUpdate', {
          padDisconnected: true,
          personArrived: false,
          luggageArrived: true,
          consignNote: '老站原始核销已拆分：陈建国仅勾选「行李到」，已寄出邮电三楼钥匙。'
        }],
        ['focus', '#chk-luggage', 1.72, 620, 'out'],
        ['wait', 1800],
        ['viewerMedia', {
          name: '第17路转报席_座席便条.jpg',
          date: '1999-03-13',
          doc: { kind: 'box-key', title: '第17路转报席便条', showTelegraphSlip: true }
        }],
        ['open', 'viewer'],
        ['focus', '#telegraph-slip', 1.66, 680, 'slow'],
        // 3s complete silence on "我自己接" per script notes
        ['wait', 3600],
        ['reset', 520]
      ]
    },
    {
      title: '未接',
      duration: 9500,
      actions: [
        ['open', 'station'],
        ['clock', '03:14'],
        ['stationUpdate', {
          nodesLit: 6,
          destNote: '原班车终点：省城　｜　状态：异地保管（17号柜）'
        }],
        ['focus', '#station-nodes', 1.56, 680, 'slow'],
        ['sound', 'ring3'],
        ['wait', 2100],
        ['alert', { from: 'shenning', time: '03:14', text: '他答应过，不听我给我妈打电话的。' }],
        ['wait', 540],
        ['move', '#tray-qq', 480],
        ['click'],
        ['chat', 'shenning'],
        ['focus', '#chat', 1.22, 640, 'slow'],
        ['wait', 2800]
      ]
    }
  ]
}

export const ep20: Episode = {
  id: 'ep20',
  code: 'EP20',
  season: 5,
  seasonTitle: '东河老火车站',
  era: '2010',
  title: '站台尽头',
  tagline: '周宇个人桌面 · 林默发来的1999车票 · 邮电三楼钥匙 · 第17路转报席 · 省城异地保管',
  aliases: ['s5e04'],
  show: ep20Show
}
