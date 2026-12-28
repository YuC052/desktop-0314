import type { Props } from '../engine/types'

// Season 3 (2008-10 · 东河广电塔老楼 FM 93.14 午夜网络电台 · NODE-04)
export const season3Archive: Props = {
  wallpaper: './images/wall-s3.jpg',
  qqTitle: '腾讯QQ 2008',
  photo: { name: 'CAM_STUDIO_17.JPG', src: './images/radio.jpg', date: "'08  10  16   03:14" },
  desktopSlot: { app: 'mail', label: '听众邮箱', domId: 'shortcut-mail' },
  me: {
    id: 'me',
    nick: '夜班DJ阿沉',
    number: '80314931',
    face: 'moon',
    signature: 'FM 93.14《末班车夜话》凌晨直播中',
    status: '在线',
    ip: '10.14.4.17',
    location: '东河市 广电塔老楼 演播室B'
  },
  groups: [
    {
      name: '深夜听友与线人',
      friends: [
        {
          id: 'rain',
          nick: '听雨',
          number: '402178691',
          face: 'cat',
          status: '在线',
          signature: '星河网吧拆了，可他还没下机。',
          ip: '218.76.41.19',
          location: '东河市 汽车站宿舍'
        },
        {
          id: 'xuyan',
          nick: '零点自习室',
          number: '18403142',
          face: 'star',
          status: '在线',
          signature: 'NODE-02 · 正在追查渡口环网',
          ip: '219.140.82.14',
          location: '省城 理工大学宿舍'
        },
        {
          id: 'night',
          nick: '寂寞沙洲冷',
          number: '311558076',
          face: 'moon',
          status: '离开',
          signature: '医院旧病案库夜班值守中',
          ip: '218.76.92.17',
          location: '东河市 人民医院内网'
        },
        {
          id: 'linmo',
          nick: '风过无痕',
          number: '37561902',
          face: 'boy',
          status: '离线',
          signature: '2006-08-17 03:14 离线',
          ip: '192.168.0.17',
          location: '东河市 星河网吧(已拆迁)'
        },
        {
          id: 'suhe',
          nick: '白鸽不回信',
          number: '20941703',
          face: 'flower',
          status: '离线',
          signature: '2004-11-14 03:14 离线',
          ip: '10.14.0.17',
          location: '东河二中 三号微机室(已封)'
        }
      ]
    },
    {
      name: '电台导播组',
      folded: true,
      friends: [
        {
          id: 'director_radio',
          nick: '老赵-发射机房',
          number: '55109314',
          face: 'dog',
          status: '离开',
          signature: '三点后不接检修电话',
          ip: '10.14.4.1',
          location: '东河广电塔 一楼机房'
        }
      ]
    }
  ],
  web: {
    radio: { title: '东河午夜网络电台 FM 93.14 - 在线直播室', url: 'http://fm9314.dh-radio.example/live/' },
    forum: { title: '百度贴吧_东河夜话吧_凌晨三点93.14放的那首旧歌谁听到了？', url: 'http://post.baidu.com/f?kz=20089314' },
    news: { title: '东河快讯 - 东河新闻网', url: 'http://www.dhnews.example/2008/1019/radio.htm' },
    missing: { title: '找不到网页', url: 'http://10.14.3.14/nodes/07.htm' },
    broken: { title: 'NODES.INI - 东河环网清单', url: 'http://10.14.0.0/ferry/nodes.ini' },
    qzone: { title: '阿沉的午夜唱片架 - Q-Zone', url: 'http://80314931.qzone.qq.com/' }
  },
  radio: {
    station: '东河市午夜网络电台',
    freq: 'FM 93.14 MHz',
    program: '《末班车夜话》',
    host: '夜班DJ阿沉',
    listeners: 16,
    live: true,
    statusText: '立体声 64kbps · 发射塔老楼线路B',
    notice: '欢迎发送匿名点歌或东河旧事投稿至邮箱',
    studioLabel: '导播玻璃实况监控 (CAM-17)',
    posts: [
      {
        author: '东河夜班的哥',
        time: '02:51',
        song: '夜曲',
        text: '刚路过东街原星河网吧路口，那栋楼都拆成平地了，车载收音机到这儿老串台。'
      },
      {
        author: '寂寞沙洲冷',
        time: '02:58',
        text: '医院老楼病案库值班中，阿沉今晚声音怎么带一点电流回声？'
      },
      {
        author: '夏天的橘子',
        time: '03:02',
        text: '南京在线收听~ 好怀念以前在东河听夜话电台的日子。'
      }
    ]
  },
  forum: {
    bar: '东河夜话吧',
    year: '2008',
    title: '昨晚凌晨三点 FM 93.14 放的那盘《末班车》试音带，底噪里是不是有两个人在说话？',
    posts: [
      {
        author: '东河夜班的哥',
        date: '2008-10-16 03:20',
        text: '太瘆人了，阿沉明明没开麦，收音机里一男一女互相问“你也从17号机进来的吗”，吓得我把车停路边了。'
      },
      {
        author: '听雨',
        date: '2008-10-16 03:25',
        text: '那是两年前星河网吧林默失踪前听的歌。谁有昨晚录播请马上私信我！'
      },
      {
        author: '零点自习室',
        date: '2008-10-16 03:29',
        text: '别再转发那段音频了。2004 年东河二中三号机房就是从这盘试音带开始的。',
        link: '进入 FM 93.14 直播页',
        page: 'radio'
      }
    ]
  },
  news: {
    site: '东河新闻网',
    title: '东河广电塔老楼昨夜突发短时停电 午夜网络电台暂停播音检修',
    date: '2008年10月19日  03:10',
    article: [
      '本报讯　10月18日深夜，位于东河市老城区的广电塔附属旧演播楼发生不明原因电路跳闸，承担午夜伴播节目的 FM 93.14 网络电台于 03:14 中断信号。',
      '据值班保安反映，当晚负责《末班车夜话》的主播陆沉（26岁）在断电前曾独自进入地下老式光纤配线间，此后未再返回播音台，仅在桌面留下一盘未标注日期的磁带与一枚写有“05-病案库”的纸条。',
      '目前广电中心已对老演播室断网封门，具体恢复播出时间另行通知。'
    ]
  },
  brokenText:
    '=== DONGHE FERRYMAN RING :: NODES.INI ===\nNODE-01 : 1999 东河旧邮电局交换机房 [ACTIVE]\nNODE-02 : 2004 东河二中三号微机室 [SEALED]\nNODE-03 : 2006 东街星河网吧17号机 [DEMOLISHED]\nNODE-04 : 2008 东河广电塔午夜演播室 [LIVE]\nNODE-05 : 东河市人民医院旧病案库 [WAKING]\nNODE-06 : 东河老火车站调度终端 [STANDBY]\nNODE-07 : [ACCESS DENIED · OUTSIDE DONGHE]\n',
  notepad: {
    file: '直播值班记录.txt',
    initial:
      '=== FM 93.14《末班车夜话》值班台账 ===\n日期：2008-10-17\n值班主播：陆沉\n备注：前台收到匿名牛皮纸包裹，内附 2004 年 IDE 旧硬盘一块（贴标：DH2Z-LAB3-17）\n'
  },
  cmd: {
    initial:
      'Microsoft Windows XP [版本 5.1.2600]\n(C) 版权所有 1985-2001 Microsoft Corp.\n\nC:\\RADIO\\STUDIO_B>'
  },
  lan: {
    title: '飞鸽传书 IPMSG [未安装进程 · 强制注入]',
    selfHost: 'RADIO-17 (10.14.4.17)',
    hosts: [
      { id: 'n02', host: 'LAB3-17', user: '苏禾 (2004)', ip: '10.14.0.17', group: 'NODE-02', online: true, eerie: true },
      { id: 'n03', host: 'XINGHE-17', user: '林默 (2006)', ip: '192.168.0.17', group: 'NODE-03', online: true, eerie: true },
      { id: 'n04', host: 'RADIO-17', user: '陆沉 (本机)', ip: '10.14.4.17', group: 'NODE-04', online: true }
    ],
    messages: []
  },
  mail: {
    account: 'dj_chen@fm9314.dh-radio.example',
    folder: '听众投稿箱',
    selectedId: 'r_welcome',
    items: [
      {
        id: 'r_welcome',
        from: '发射机房-老赵',
        fromAddr: 'zhao@dh-radio.example',
        to: '陆沉 <dj_chen@fm9314.dh-radio.example>',
        subject: '老楼配线间昨晚 03:14 又自己接通了旧邮电局干线',
        date: '2008-10-15 23:40',
        unread: false,
        body: [
          '阿沉，今晚播完两点半就早点下播。',
          '老演播室地下那根 1999 年邮电局留下的老铜缆老是带电，要是听见导播玻璃外有人敲，别开门。'
        ]
      }
    ]
  },
  track: {
    name: '末班车 (93.14 凌晨母带修复版).mp3',
    length: 204,
    lyrics: [
      [0, '末班车 · FM 93.14 夜间电台'],
      [6, '2004 年的广播 还在四楼空转'],
      [12, '2006 年星河网吧 拆成了平地'],
      [18, '可 17 号机的光标 从未停止'],
      [25, '你在话筒前听见我们了吗'],
      [31, '别看导播玻璃外面'],
      [38, '七个节点 已经亮了四个'],
      [46, '下一班车 开往市医院旧病案库'],
      [54, '⋯ ⋯']
    ]
  }
}
