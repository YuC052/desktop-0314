import type { DesktopProfile } from '../desktop/profiles'
import { asProfile, asSelfProfile } from './characters'

/**
 * 周宇（听雨）个人电脑配置
 * 性格念旧、重感情，桌面略显杂乱，保留多年未整理的 QQ 分组与旧照片。
 * - 「林默发来的」修改日期永远停留在 2006-08-17
 * - 「高中毕业照」里只有林默那张没有缩略图
 * - 回收站留着反复删改的寻人启事
 * - 「新建文件夹 (2)」每次重新打开体积悄悄增加 4 KB
 * - QQ「高中同学」分组人数比可见好友多 1 人（ghostCountOffset: 1）
 */
export function createZhouyuProfile(year: '2006' | '2010' | '2013' = '2010'): DesktopProfile {
  return {
    id: `zhouyu-${year}`,
    ownerId: 'zhouyu',
    ownerLabel: '周宇（听雨）',
    machineLabel: '汽车站宿舍 · 家用台式机',
    year,
    kind: 'personal',
    wallpaper: './images/wall-zhouyu.jpg',
    wallpaperTint: '#162230',
    startUser: '周宇 (汽车站宿舍)',
    machineBadge: '周宇的电脑 · 汽车站宿舍',
    me: asSelfProfile('zhouyu', {
      displayName: '周宇（听雨）',
      signature: '最后一班车，留个座。',
      status: '在线',
      ip: '218.76.41.19',
      location: '东河市 汽车站宿舍'
    }),
    qqTitle: year === '2006' ? '腾讯QQ 2006' : '腾讯QQ 2010',
    groups: [
      {
        name: '高中同学',
        ghostCountOffset: 1,
        friends: [
          asProfile('linmo', {
            id: 'linmo',
            status: '离线',
            signature: '2006-08-17 03:14 离线'
          }),
          {
            id: 'xiaopang',
            nick: '东街老陈面馆',
            remark: '大鹏（高中同桌）',
            number: '51982043',
            face: 'dog',
            status: '在线',
            signature: '周末凑局打球，差一人',
            ip: '218.76.44.10',
            location: '东河市 电信'
          },
          {
            id: 'juzi',
            nick: '夏天的橘子',
            remark: '刘敏（班长）',
            number: '44718290',
            face: 'girl',
            status: '离线',
            signature: '在省城实习，忙成狗',
            ip: '219.140.55.12',
            location: '省城 电信'
          }
        ]
      },
      {
        name: '调查联系',
        friends: [
          asProfile('xuyan', {
            id: 'xuyan',
            status: '在线',
            signature: '已到东河老站，票证室在清最后两箱底票。'
          }),
          asProfile('guming', {
            id: 'guming',
            status: '离开',
            signature: '市医院夜班 · 手机静音'
          }),
          asProfile('chen', {
            id: 'chen',
            status: '在线',
            signature: '老邮电宿舍，有事直接发消息。'
          })
        ]
      },
      {
        name: '家里人',
        folded: true,
        friends: [
          {
            id: 'mom',
            nick: '家里的号',
            remark: '妈',
            number: '60198821',
            face: 'flower',
            status: '离线',
            signature: '天冷记得加件衣裳',
            ip: '218.76.41.20',
            location: '东河市 汽车站宿舍'
          }
        ]
      }
    ],
    shortcuts: [
      { id: 'zy-pc', label: '我的电脑', icon: 'pc', col: 0, row: 0, app: 'explorer', folderId: 'desktop' },
      { id: 'zy-trash', domId: 'shortcut-trash', label: '回收站', icon: 'trashFull', col: 0, row: 1, app: 'explorer', folderId: 'recycle', title: '包含 3 个已删除项目' },
      { id: 'zy-grad', domId: 'shortcut-grad', label: '高中毕业照', icon: 'folder', col: 0, row: 2, app: 'explorer', folderId: 'grad_photos', title: '修改日期: 2005-06-18' },
      { id: 'zy-linmo', domId: 'shortcut-linmo-folder', label: '林默发来的', icon: 'folder', col: 0, row: 3, app: 'explorer', folderId: 'linmo_sent', title: '修改日期: 2006-08-17 03:14' },
      { id: 'zy-cafe', label: '东街网吧照片', icon: 'folder', col: 0, row: 4, app: 'explorer', folderId: 'cafe_photos', title: '修改日期: 2006-08-19' },
      { id: 'zy-missing', domId: 'shortcut-missing-doc', label: '寻人启事_修改3.doc', icon: 'doc', col: 0, row: 5, app: 'notepad', notepadFile: '寻人启事_修改3.doc', notepadText: '寻人启事（第三稿）\n姓名：林默，男，21岁，身高176cm。\n2006年8月17日凌晨在东街星河网吧上网后失去联系。\n走时穿浅灰色短袖，背黑色双肩包，包里有一副白色头戴式耳机。\n—— 这版还没来得及去打印店印。' },
      { id: 'zy-new2', domId: 'shortcut-newfolder', label: '新建文件夹 (2)', icon: 'folder', col: 1, row: 1, jitterX: 7, jitterY: 6, app: 'explorer', folderId: 'new_folder_2' },
      { id: 'zy-bill', domId: 'shortcut-notepad', label: '明天记得交电费.txt', icon: 'notepad', col: 1, row: 2, jitterX: -5, jitterY: 8, app: 'notepad', notepadFile: '明天记得交电费.txt', notepadText: '1. 周五前把汽车站宿舍电费交了（42.5元）\n2. 耳机线接触不良，去电子城换个插头\n3. 周末给林默妈妈带两斤桔子，别提查火车站的事\n' },
      { id: 'zy-cs', label: '反恐精英 1.5', icon: 'game', isShortcut: true, col: 1, row: 3, jitterX: 6, jitterY: 4, app: 'explorer', folderId: 'desktop' },
      { id: 'zy-qq', label: '腾讯QQ', icon: 'qq', isShortcut: true, col: 1, row: 4, jitterX: -3, jitterY: 5, app: 'qq' },
      { id: 'zy-player', label: '千千静听', icon: 'player', isShortcut: true, col: 1, row: 5, jitterX: 4, jitterY: 3, app: 'player' }
    ],
    filesystem: {
      rootFolderId: 'linmo_sent',
      folders: {
        desktop: {
          id: 'desktop',
          name: '桌面',
          path: 'C:\\Documents and Settings\\ZhouYu\\桌面',
          viewMode: 'details',
          files: [
            { id: 'd-grad', name: '高中毕业照', icon: 'folder', typeLabel: '文件夹', sizeKb: 0, modified: '2005-06-18 16:40', openFolderId: 'grad_photos' },
            { id: 'd-linmo', name: '林默发来的', icon: 'folder', typeLabel: '文件夹', sizeKb: 0, modified: '2006-08-17 03:14', openFolderId: 'linmo_sent', note: '修改日期自 2006 年 8 月 17 日后未变过' },
            { id: 'd-cafe', name: '东街网吧照片', icon: 'folder', typeLabel: '文件夹', sizeKb: 0, modified: '2006-08-19 04:12', openFolderId: 'cafe_photos' },
            { id: 'd-new2', name: '新建文件夹 (2)', icon: 'folder', typeLabel: '文件夹', sizeKb: 24, modified: '2010-11-12 03:09', growsKb: 4, openFolderId: 'new_folder_2' },
            { id: 'd-missing', name: '寻人启事_修改3.doc', icon: 'doc', typeLabel: 'Microsoft Word 文档', sizeKb: 38, modified: '2006-09-02 22:18', openApp: 'notepad' },
            { id: 'd-bill', name: '明天记得交电费.txt', icon: 'txt', typeLabel: '文本文档', sizeKb: 1, modified: '2010-11-08 21:05', openApp: 'notepad' }
          ]
        },
        linmo_sent: {
          id: 'linmo_sent',
          name: '林默发来的',
          path: 'C:\\Documents and Settings\\ZhouYu\\桌面\\林默发来的',
          viewMode: 'thumbnails',
          subtitle: '修改日期：2006-08-17 03:14',
          files: [
            {
              id: 'lm-noodle',
              name: '东街宵夜_0722.jpg',
              icon: 'photo',
              typeLabel: 'JPEG 图像',
              sizeKb: 412,
              modified: '2006-07-22 23:41',
              captureDate: '2006-07-22 23:18',
              photoSrc: './images/wall-zhouyu.jpg',
              photoDate: '2006-07-22 23:18',
              note: '东街路口大排档，两碗炒粉'
            },
            {
              id: 'lm-earphone',
              name: '白耳机_17号机.jpg',
              icon: 'photo',
              typeLabel: 'JPEG 图像',
              sizeKb: 528,
              modified: '2006-08-16 22:50',
              captureDate: '2006-08-16 22:47',
              photoSrc: './images/cafe.png',
              photoDate: '2006-08-16 22:47',
              note: '17 号机桌角，白色头戴耳机和上机卡'
            },
            {
              id: 'lm-ticket',
              name: 'IMG_0314_车票.jpg',
              icon: 'photo',
              typeLabel: 'JPEG 图像',
              sizeKb: 314,
              modified: '2006-08-17 03:14',
              captureDate: '1999-03-14 03:14',
              eerie: true,
              note: '拍摄日期：1999-03-14 03:14（东河站 · K314）',
              viewerDoc: {
                kind: 'ticket-k314',
                title: 'IMG_0314_车票.jpg',
                date: '1999-03-14 03:14',
                revealEdge: true,
                showBackNote: true
              }
            },
            {
              id: 'lm-sunset',
              name: '汽车站晚霞.jpg',
              icon: 'photo',
              typeLabel: 'JPEG 图像',
              sizeKb: 386,
              modified: '2006-08-11 19:20',
              captureDate: '2006-08-11 19:12',
              photoSrc: './images/wall-zhouyu.jpg',
              photoDate: '2006-08-11 19:12',
              note: '宿舍楼下公交站'
            }
          ]
        },
        grad_photos: {
          id: 'grad_photos',
          name: '高中毕业照',
          path: 'C:\\Documents and Settings\\ZhouYu\\桌面\\高中毕业照',
          viewMode: 'thumbnails',
          files: [
            { id: 'gp-1', name: '01_全班合影_操场.jpg', icon: 'photo', typeLabel: 'JPEG 图像', sizeKb: 892, modified: '2005-06-18 10:15', photoSrc: './images/wall-xuyan.jpg', photoDate: '2005-06-18' },
            { id: 'gp-2', name: '02_304寝室.jpg', icon: 'photo', typeLabel: 'JPEG 图像', sizeKb: 615, modified: '2005-06-18 11:02', photoSrc: './images/wall-zhouyu.jpg', photoDate: '2005-06-18' },
            { id: 'gp-3', name: '03_校门口冰棍.jpg', icon: 'photo', typeLabel: 'JPEG 图像', sizeKb: 540, modified: '2005-06-18 12:30', photoSrc: './images/wall-xuyan.jpg', photoDate: '2005-06-18' },
            { id: 'gp-4', name: '04_林默_毕业单人.jpg', icon: 'photo', typeLabel: 'JPEG 图像', sizeKb: 478, modified: '2005-06-18 14:10', missingThumb: true, note: '无法生成预览缩略图' }
          ]
        },
        cafe_photos: {
          id: 'cafe_photos',
          name: '东街网吧照片',
          path: 'C:\\Documents and Settings\\ZhouYu\\桌面\\东街网吧照片',
          viewMode: 'thumbnails',
          files: [
            { id: 'cp-1', name: 'IMG_0818_17.JPG', icon: 'photo', typeLabel: 'JPEG 图像', sizeKb: 642, modified: '2006-08-18 02:45', photoSrc: './images/cafe.png', photoDate: '2006-08-18 02:45' }
          ]
        },
        new_folder_2: {
          id: 'new_folder_2',
          name: '新建文件夹 (2)',
          path: 'C:\\Documents and Settings\\ZhouYu\\桌面\\新建文件夹 (2)',
          viewMode: 'details',
          files: [
            { id: 'nf-1', name: 'temp_cache.dat', icon: 'txt', typeLabel: 'DAT 文件', sizeKb: 16, modified: '2010-11-12 03:14', growsKb: 4, note: '每次打开都会多出几 KB' }
          ]
        },
        recycle: {
          id: 'recycle',
          name: '回收站',
          path: '回收站',
          viewMode: 'details',
          files: [
            { id: 'rc-1', name: '寻人启事_修改1.doc', icon: 'doc', typeLabel: 'Microsoft Word 文档', sizeKb: 31, modified: '2006-08-21 01:12', note: '原位置：桌面' },
            { id: 'rc-2', name: '寻人启事_修改2.doc', icon: 'doc', typeLabel: 'Microsoft Word 文档', sizeKb: 36, modified: '2006-08-26 02:44', note: '原位置：桌面' },
            { id: 'rc-3', name: '给林默妈的短信草稿.txt', icon: 'txt', typeLabel: '文本文档', sizeKb: 1, modified: '2008-10-20 03:09', note: '原位置：桌面' }
          ]
        }
      }
    },
    typingHabit: {
      speedMultiplier: 1.06,
      imeName: '智能 ABC　标准',
      baseTremor: 0
    }
  }
}
