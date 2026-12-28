import type { Props } from '../engine/types'

// Season 4 (2009-03 · 东河市人民医院地下旧病案库 17 号检索机 · NODE-05)
export const season4Archive: Props = {
  wallpaper: './images/wall-s4.jpg',
  qqTitle: '腾讯QQ 2009',
  photo: { name: 'IMG_0311_17.JPG', src: './images/hospital.jpg', date: "'09  03  11   03:14" },
  desktopSlot: { app: 'his', label: '病案检索终端', domId: 'shortcut-his' },
  me: {
    id: 'me',
    nick: '寂寞沙洲冷',
    number: '311558076',
    face: 'moon',
    signature: '市人民医院旧病案库夜班值守中',
    status: '在线',
    ip: '10.14.5.17',
    location: '东河市 人民医院地下旧病案库 17号机'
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
          signature: '我和许言已经到东河了，千万别关机。',
          ip: '10.14.5.17',
          location: '东河市 人民医院旧病案库 (异常跳转)'
        },
        {
          id: 'xuyan',
          nick: '零点自习室',
          number: '18403142',
          face: 'star',
          status: '在线',
          signature: 'NODE-02 · 正在核对 1999 原始档案',
          ip: '219.140.82.14',
          location: '东河市 汽车站旅馆'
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
          location: '东河二中 三号微机室'
        }
      ]
    },
    {
      name: '医院信息科',
      folded: true,
      friends: [
        {
          id: 'wu_doc',
          nick: '吴主任-病案室',
          number: '50291999',
          face: 'dog',
          status: '离线',
          signature: '老住院楼地下室 3 月 15 日封存',
          ip: '10.14.5.1',
          location: '东河市 人民医院信息科'
        }
      ]
    }
  ],
  web: {
    tianya: {
      title: '天涯社区_莲蓬鬼话_深夜在医院地下旧病案库值班，1999年的袋子里掉出失踪主播工牌',
      url: 'http://www.tianya.cn/publicforum/content/no16/1/314005.shtml'
    },
    forum: {
      title: '百度贴吧_东河吧_市医院老住院楼地下室半夜老传出广播电流声？',
      url: 'http://post.baidu.com/f?kz=20090314'
    },
    news: {
      title: '东河新闻网 - 市人民医院老住院楼地下旧病案库将于3月15日搬迁封存',
      url: 'http://www.dhnews.example/2009/0313/hospital17.htm'
    },
    missing: {
      title: '找不到网页',
      url: 'http://10.14.5.17/his/archive/19990314.htm'
    },
    broken: {
      title: 'FERRY_NODE05.LOG - 只读归档日志',
      url: 'http://10.14.5.17/ferry/node05.log'
    },
    qzone: {
      title: '寂寞沙洲冷的空间 - Q-Zone',
      url: 'http://311558076.qzone.qq.com/'
    }
  },
  tianya: {
    board: '莲蓬鬼话',
    title: '深夜在市医院地下旧病案库值班，从1999年封存袋里掉出一张去年失踪主播的工牌！',
    clicks: 314,
    replies: 17,
    year: '2009',
    posts: [
      {
        author: '寂寞沙洲冷',
        date: '2009-3-11 02:51:14',
        text: '坐标东河市人民医院老住院楼地下室，我在信息科做夜班病案数字化录入。今晚清理 1999 年 3 月封存的牛皮纸急诊袋，刚拆开绳子，桌面掉出一张蓝绳塑料工牌——上面赫然写着去年广电塔失踪主播“陆沉”的名字！\n刚才顺手拿数码相机拍了张现场照，谁来告诉我这不是恶作剧？',
        photo: true
      },
      {
        author: '东河老夜班',
        date: '2009-3-11 02:56:08',
        text: '楼主赶紧拉闸走人！老楼地下室紧挨着当年旧太平间 17 号柜，听说 1999 年 3 月 14 日半夜拉过一次全院跳闸，那之后 17 号检索机就邪门得很。'
      },
      {
        author: '夜班DJ阿沉',
        date: '2009-3-11 03:14:00',
        text: '顾明，把我的广电工牌放回袋子里，千万别开 17 号检索机！顺便看一眼你照片左边的绿铁门玻璃。',
        eerie: true
      },
      {
        author: '听雨',
        date: '2009-3-11 03:02:41',
        text: '楼主是不是二中 04 届的顾明？！楼上时间戳超前了，现在才三点零二分！我们正在往市医院赶，千万别给门外任何人开门！',
        link: '查看东河新闻网：老楼地下室搬迁公告',
        page: 'news'
      }
    ]
  },
  forum: {
    bar: '东河吧',
    year: '2009',
    title: '市医院老住院楼地下室这周要封存了，听说里面还连着1999年邮电局的旧专线？',
    posts: [
      {
        author: '寂寞沙洲冷',
        date: '2009-03-11 02:40',
        text: '以前在二中吧、星河网吧帖和93.14电台都潜水看过，没想到第五个节点就在我值班的病案库里。',
        link: '转到天涯莲蓬鬼话原帖',
        page: 'tianya'
      },
      {
        author: '零点自习室',
        date: '2009-03-11 02:48',
        text: '顾明，保住 1999-03-14 那份急诊档案编号，不要直接用 17 号机联网！'
      }
    ]
  },
  news: {
    site: '东河新闻网',
    title: '市人民医院老住院楼地下旧病案库将于 3 月 15 日正式搬迁封存',
    date: '2009年03月13日  03:07',
    article: [
      '本报讯　因东河市人民医院老住院楼整体改造，位于地下一层的 1995–2005 年纸质旧病案库及原 17 号内网检索终端将于本月 15 日彻底断电封存。',
      '据院信息科介绍，该地下病案库早年紧邻旧太平间 17 号冷柜通道，1999 年曾接入市旧邮电局应急专线以备份急诊档案。近期多名夜班人员反映，每逢凌晨三时许，未通广播线路的地下室常传出老式磁带电流声。',
      '院方提醒，封存期间无关人员严禁进入地下东侧走廊及 17 号检索机房。'
    ]
  },
  brokenText:
    '=== DONGHE FERRYMAN RING :: NODE-05 DUMP ===\nHOST=HIS-ARCH17  IP=10.14.5.17  PORT=3140\nRECORD_LOCK=DH-1999-0314-00 [READONLY]\nSIGNER=SHEN_YAN [DONGHE_POST_1999]\nNEXT_HOP=NODE-06 [10.14.6.17 :: OLD_STATION_K314]\n▒▒▒▒ 1999-03-14 03:14 出生日期校验失败 拒绝签发死亡证明 ▒▒▒▒\n',
  notepad: {
    file: '病案库夜班登记.txt',
    initial:
      '=== 东河市人民医院 旧病案库夜班登记本 ===\n日期：2009-03-11\n值班录入员：顾明（信息科）\n异常记录：1999 年 3 月封存袋内掉出广电工牌一枚（姓名：陆沉，编号 0417）\n'
  },
  cmd: {
    initial:
      'Microsoft Windows XP [版本 5.1.2600]\n(C) 版权所有 1985-2001 Microsoft Corp.\n\nC:\\HIS_ARCHIVE\\NODE05>'
  },
  his: {
    title: '东河市人民医院 HIS 病案检索终端 v2.4',
    terminal: 'HIS-ARCH17 (10.14.5.17)',
    operator: '顾明 (信息科夜班)',
    initialQuery: '',
    selectedId: 'rec_norm',
    records: [
      {
        id: 'rec_norm',
        caseNo: 'DH-1999-0313-42',
        patient: '赵建民',
        gender: '男',
        birthDate: '1958-06-12',
        admitDate: '1999-03-13 21:15',
        department: '普外科',
        status: '已归档',
        doctor: '值班医师-李',
        guardian: '赵秀兰',
        items: '常规住院单据',
        notes: [
          '1999-03-13 急性阑尾炎术后观察，生命体征平稳，已常规归档。'
        ]
      },
      {
        id: 'rec_1999',
        caseNo: 'DH-1999-0314-00',
        patient: '沈[██]',
        gender: '未知',
        birthDate: '2009-03-14',
        admitDate: '1999-03-14 03:14',
        department: '急诊抢救室',
        status: '时间校验异常',
        doctor: '值班医师-吴',
        guardian: '沈砚 (东河邮电局)',
        items: '空白磁带《末班车》一盘、广电工牌(0417·2008年出现)',
        evidencePhoto: 'IMG_0311_17.JPG (病案桌广电工牌与门玻璃实拍)',
        eerie: true,
        notes: [
          '1999-03-14 03:14 急诊 120 自东河老火车站 K314 次夜班列车抬入，入院时心跳骤停。',
          '异常告警：系统检测到本病历出生日期（2009-03-14）晚于死亡/离院日期（1999-03-14）整整十年！',
          '家属签字栏：沈砚（东河邮电局）拒绝签发死亡证明，并当夜接入 10.14.0.0 环网专线。'
        ]
      }
    ]
  },
  lan: {
    title: '飞鸽传书 IPMSG [未安装进程 · 强制注入]',
    selfHost: 'HIS-ARCH17 (10.14.5.17)',
    hosts: [
      { id: 'n02', host: 'LAB3-17', user: '苏禾 (2004)', ip: '10.14.0.17', group: 'NODE-02', online: true, eerie: true },
      { id: 'n03', host: 'XINGHE-17', user: '林默 (2006)', ip: '192.168.0.17', group: 'NODE-03', online: true, eerie: true },
      { id: 'n04', host: 'RADIO-17', user: '陆沉 (2008)', ip: '10.14.4.17', group: 'NODE-04', online: true, eerie: true },
      { id: 'n05', host: 'HIS-ARCH17', user: '顾明 (本机)', ip: '10.14.5.17', group: 'NODE-05', online: true }
    ],
    messages: []
  },
  mail: {
    clientTitle: 'Foxmail 6.5',
    account: 'guming_his@dh-hosp.example',
    folder: '收件箱',
    selectedId: 'h_welcome',
    items: [
      {
        id: 'h_welcome',
        from: '信息科-吴主任',
        fromAddr: 'wu_med@dh-hosp.example',
        to: '顾明 <guming_his@dh-hosp.example>',
        subject: '老楼地下室封存前夜班交接注意',
        date: '2009-03-11 22:10',
        unread: false,
        body: [
          '小顾：3 月 15 日前把 1999 年 3 月那几箱旧急诊病案扫完就行。',
          '地下室 17 号检索机连着当年邮电局留下的老专线，半夜要是自己打印病历或心电监护室那边响警报，别理它，天亮直接锁门。'
        ]
      }
    ]
  },
  track: {
    name: '末班车 (2009 地下室干扰录播).mp3',
    length: 204,
    lyrics: [
      [0, '末班车 · 1999-03-14 03:14'],
      [6, '十年前的今晚 急救灯熄灭在长廊尽头'],
      [12, 'K314 次夜班车 停在东河旧站台'],
      [18, '牛皮纸病案袋 封着一个不肯天亮的名字'],
      [25, '沈砚在死亡证明那一栏 划掉了日期'],
      [31, '地下室绿铁门外 有人贴着玻璃在看你'],
      [38, '七个节点 已经亮了五个'],
      [46, '下一班车 开往东河老火车站调度室'],
      [54, '⋯ ⋯']
    ]
  }
}
