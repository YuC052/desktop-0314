import type { Props } from '../engine/types'

// Season 2 (2004-11 · 东河二中实验楼四楼 三号微机室 · NODE-02)
export const season2Archive: Props = {
  wallpaper: './images/wall-s2.jpg',
  qqTitle: '腾讯QQ 2004',
  photo: { name: 'DSC00417.JPG', src: './images/lab.jpg', date: "'04  11  12   03:14" },
  desktopSlot: { app: 'lan', label: '飞鸽传书', domId: 'shortcut-lan' },
  me: {
    id: 'me',
    nick: '零点自习室',
    number: '18403142',
    face: 'star',
    signature: '高三信息奥赛 · 机房值班中',
    status: '在线',
    ip: '10.14.0.17',
    location: '东河二中  三号微机室  17号机'
  },
  groups: [
    {
      name: '高三(4)班',
      friends: [
        {
          id: 'suhe',
          nick: '白鸽不回信',
          number: '20941703',
          face: 'flower',
          status: '隐身',
          signature: '广播站试音带《末班车》未剪完',
          ip: '10.14.0.17',
          location: '东河二中  三号微机室  17号机'
        },
        {
          id: 'night',
          nick: '寂寞沙洲冷',
          number: '311558076',
          face: 'moon',
          status: '离开',
          signature: '晚自习挂机，别踢',
          ip: '218.76.19.88',
          location: '东河市 电信'
        },
        {
          id: 'chen_stu',
          nick: '小陈',
          number: '37210027',
          face: 'sun',
          status: '在线',
          signature: '高考倒计时 208 天',
          ip: '218.76.14.21',
          location: '东河市 电信'
        },
        {
          id: 'rain',
          nick: '听雨',
          number: '402178691',
          face: 'cat',
          status: '离线',
          signature: '毕业以后还能回机房吗？',
          ip: '218.76.41.19',
          location: '东河市 汽车站宿舍'
        }
      ]
    },
    {
      name: '奥赛与机房',
      folded: true,
      friends: [
        {
          id: 'teacher',
          nick: '陈老师',
          number: '10048219',
          face: 'dog',
          status: '离线',
          signature: '三号机房已封，勿进',
          ip: '10.14.0.1',
          location: '东河二中  实验楼服务器'
        }
      ]
    },
    { name: '陌生人', folded: true, friends: [] }
  ],
  web: {
    forum: { title: '百度贴吧_东河二中吧_三号机房17号机的防尘布谁掀的？', url: 'http://post.baidu.com/f?kz=4170314' },
    news: { title: '校务公告 - 东河教育信息网', url: 'http://www.dhedu.example/2004/1115/lab3.htm' },
    missing: { title: '找不到网页', url: 'http://10.14.0.1/ferry/node02.htm' },
    broken: { title: 'FERRY_0314.LOG - 无标题文档', url: 'http://10.14.0.0/node02/dump.txt' },
    qzone: { title: '白鸽的屋顶电台 - Q-Zone', url: 'http://20941703.qzone.qq.com/' }
  },
  forum: {
    bar: '东河二中吧',
    year: '2004',
    title: '三号机房早就拉闸了，刚才路过四楼怎么17号机的防尘布被掀开了？',
    posts: [
      {
        author: '高三走读生',
        date: '2004-11-12 02:49',
        text: '忘拿英语卷子回实验楼，透过门缝拍的。\n全屋机器都盖着塑料布，就17号机亮着桌面，吓死我了。',
        photo: true
      },
      {
        author: '寂寞沙洲冷',
        date: '2004-11-12 02:54',
        text: '三号机房上周五就被陈老师拉总闸封了啊，门上不是贴了条？怎么可能通电。'
      },
      {
        author: '白鸽不回信',
        date: '2004-11-12 03:14',
        text: '别放大绿铁门那块小玻璃。\n你拍这张照片的时候，里面根本没有开灯。'
      },
      {
        author: '风过无痕',
        date: '2004-11-12 02:59',
        text: '刚毕业的学长路过，三楼时间怎么超前了？现在才三点不到啊。'
      },
      {
        author: '218.76.＊.＊',
        date: '2004-11-12 03:03',
        text: '四楼西侧消防门早就焊死了，别半夜去实验楼。',
        link: '东河教育信息网：校务通告',
        page: 'news'
      }
    ]
  },
  news: {
    site: '东河教育信息网',
    title: '通告：东河二中实验楼三号微机室线路老化停用',
    date: '2004年11月12日  16:40',
    article: [
      '本网讯　因实验楼四楼三号微机室建于1999年、供电与老旧网线频发跳闸异常，校方决定即日起永久停用该机房，并封闭四楼西侧旧消防门。',
      '原机房内 24 台台式计算机将由总务处统一封存登记，择期对外折价处理，各班同学未经许可严禁私自进入。',
      '另据广播站通知，晚自习后试音室同步关闭，所有未归还磁带请交至值班室。'
    ]
  },
  brokenText:
    '=== FERRY_0314 DONGHE RING DUMP ===\nNODE_ID=02  LOC=DH2Z_LAB3  PORT=3140\nSYNC_PEER=10.14.0.0 [DONGHE-POST-1999]\nSTATUS=UNLOGGED_SESSION_DETECTED\nWARNING: DO NOT FORMAT C:\\FERRY\\FERRY_0314.GHO\nNEXT_TARGET=NODE_03 [PENDING_AUCTION]\n▒▒▒▒ 烫烫烫 0x00000314 渡口值班员 尚未登出 ▒▒▒▒\n',
  qzone: {
    owner: '白鸽的屋顶电台',
    ownerNick: '白鸽不回信',
    ownerNumber: '20941703',
    ownerFace: 'flower',
    ownerStatus: '离线',
    readCount: 17,
    subtitle: '把没说出口的话，录进凌晨的磁带里。',
    mood: '四楼广播喇叭刚才自己响了，里面在念一个不认识的名字。',
    entryTitle: '[加密随笔] 《末班车》试音带里多了一个声音',
    entryDate: '2004-11-14 03:14',
    entryLines: [
      '昨晚我明明在宿舍睡觉，可桌面录音机自己录了四分钟底噪。',
      '倒带听见一个男生一直在喊“星河网吧 17 号机”，我们学校附近有这家网吧吗？'
    ],
    albumTitle: '实验楼四楼_凌晨抓拍 (1)',
    visitors: [
      { name: '零点自习室', face: 'star', time: '02:44', note: '东河二中' },
      { name: '寂寞沙洲冷', face: 'moon', time: '02:51', note: '东河市 电信' },
      { name: '渡口值班员', face: 'moon', time: '03:14', note: '来自 NODE-00', eerie: true }
    ],
    guestbook: [
      { author: '小陈', time: '2004-11-13 22:08', text: '苏禾你今天晚自习怎么没来？班主任到处找你呢。' },
      { author: '10.14.0.0', time: '2004-11-14 03:14', text: '四楼门已经打开了，下来取你的磁带。' }
    ]
  },
  notepad: {
    file: '机房维护记录.txt',
    initial:
      '=== 东河二中三号微机室 维护日志 ===\n日期：2004-11-12\n维护人：高三(4) 许言\n备注：17号机 D 盘发现只读镜像 FERRY_0314.GHO（无法删除）\n'
  },
  cmd: {
    initial:
      'Microsoft Windows XP [版本 5.1.2600]\n(C) 版权所有 1985-2001 Microsoft Corp.\n\nC:\\LAB3\\Seat17>'
  },
  lan: {
    title: '飞鸽传书 IPMSG 2004 - 东河二中三号机房',
    selfHost: 'LAB3-17 (10.14.0.17)',
    hosts: [
      { id: 'lab01', host: 'LAB3-01', user: '已关机', ip: '10.14.0.1', group: '三号机房', online: false },
      { id: 'lab09', host: 'LAB3-09', user: '已关机', ip: '10.14.0.9', group: '三号机房', online: false },
      { id: 'lab17', host: 'LAB3-17', user: '许言（本机）', ip: '10.14.0.17', group: '三号机房', online: true },
      { id: 'lab24', host: 'LAB3-24', user: '已关机', ip: '10.14.0.24', group: '三号机房', online: false }
    ],
    messages: []
  },
  mail: {
    account: 'xuyan@dh2z.edu.example',
    folder: '收件箱',
    selectedId: 'm_notice',
    items: [
      {
        id: 'm_notice',
        from: '陈老师',
        fromAddr: 'chenjg@dh2z.edu.example',
        to: '许言 <xuyan@dh2z.edu.example>',
        subject: '【紧急】严禁格式化 17 号机 D 盘！',
        date: '2004-11-13 03:14',
        unread: true,
        eerie: true,
        attachment: 'DSC00417.JPG (门缝监控快照)',
        openApp: 'viewer',
        body: [
          '小许：',
          '今晚不论你看到 17 号机屏幕上跳出什么文件，千万不要格式化 C:\\FERRY 或 D:\\FERRY_0314.GHO。',
          '这批电脑下周就要移交封存。如果你听见四楼绿铁门有人敲玻璃，立刻拔掉耳机，不要回头看玻璃。'
        ]
      },
      {
        id: 'm_olympiad',
        from: '信息奥赛组',
        fromAddr: 'oi@dh2z.edu.example',
        to: '高三竞赛班',
        subject: '关于周五晚自习暂停上机的通知',
        date: '2004-11-11 18:20',
        unread: false,
        body: [
          '各位同学：实验楼四楼三号微机室已停止供电，本周五起上机训练全部移至二楼一号机房。'
        ]
      }
    ]
  },
  track: {
    name: '末班车 (2004 校园广播试音带).mp3',
    length: 196,
    lyrics: [
      [0, '末班车 · 东河二中广播站试音带'],
      [5, '晚自习下课后 四楼亮着一盏灯'],
      [11, '白鸽在走廊尽头 问谁忘了关机'],
      [17, '磁带转到 A 面第三分钟'],
      [23, '门外传来了不属于今天的脚步声'],
      [29, '广播里 突然念出了一个未来的名字'],
      [36, '别把这批电脑卖去东街'],
      [44, '03:14 的门 正在打开'],
      [52, '⋯ ⋯']
    ]
  }
}
