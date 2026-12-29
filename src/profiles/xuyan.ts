import type { DesktopProfile } from '../desktop/profiles'
import { asProfile, asSelfProfile } from './characters'

/**
 * 许言（零点自习室）个人电脑配置
 * 理性、谨慎、严格按编号和日期归档。
 * 唯独「苏禾的东西」没有编号、没有日期——无需解释。
 */
export function createXuyanProfile(year: '2004' | '2010' | '2012' = '2010'): DesktopProfile {
  return {
    id: `xuyan-${year}`,
    ownerId: 'xuyan',
    ownerLabel: '许言（零点自习室）',
    machineLabel: '许言的 ThinkPad 笔记本',
    year,
    kind: 'personal',
    wallpaper: './images/wall-xuyan.jpg',
    wallpaperTint: '#0b2447',
    startUser: '许言 (零点自习室)',
    machineBadge: '许言的笔记本 · 编号归档',
    me: asSelfProfile('xuyan', {
      displayName: '许言（零点自习室）',
      signature: '所有文件保留原始日期与校验值。',
      status: '在线',
      ip: '219.140.82.14',
      location: '东河市 东街招待所'
    }),
    qqTitle: year === '2004' ? '腾讯QQ 2004' : '腾讯QQ 2010',
    groups: [
      {
        name: '调查联系',
        friends: [
          asProfile('zhouyu', {
            id: 'zhouyu',
            status: '在线',
            signature: '最后一班车，留个座。'
          }),
          asProfile('guming', {
            id: 'guming',
            status: '离开',
            signature: '市医院夜班，有事留言'
          }),
          asProfile('chen', {
            id: 'chen',
            status: '在线',
            signature: '老邮电宿舍'
          })
        ]
      },
      {
        name: '高中同学',
        friends: [
          asProfile('suhe', {
            id: 'suhe',
            status: '离线',
            signature: '2004-11-14 03:14 离线'
          })
        ]
      },
      {
        name: '大学宿舍',
        folded: true,
        friends: [
          {
            id: 'zhaokai',
            nick: '夜游神老赵',
            remark: '赵凯（302室友）',
            number: '77420915',
            face: 'sun',
            status: '在线',
            signature: '论文查重过了！晚上搓一顿',
            ip: '219.140.66.8',
            location: '省城 大学城'
          }
        ]
      }
    ],
    shortcuts: [
      { id: 'xy-01', domId: 'shortcut-xy-01', label: '01_二中原始资料', icon: 'folder', col: 0, row: 0, app: 'explorer', folderId: 'xy_01' },
      { id: 'xy-02', label: '02_星河网吧', icon: 'folder', col: 0, row: 1, app: 'explorer', folderId: 'xy_02' },
      { id: 'xy-03', label: '03_电台备份', icon: 'folder', col: 0, row: 2, app: 'explorer', folderId: 'xy_03' },
      { id: 'xy-ro', label: '20041114_只读', icon: 'folder', col: 0, row: 3, app: 'explorer', folderId: 'xy_readonly' },
      { id: 'xy-thesis', label: '毕业设计', icon: 'folder', col: 0, row: 4, app: 'explorer', folderId: 'xy_thesis' },
      { id: 'xy-suhe', domId: 'shortcut-suhe-folder', label: '苏禾的东西', icon: 'folder', col: 0, row: 5, app: 'explorer', folderId: 'xy_suhe' },
      { id: 'xy-rar', label: 'WinRAR', icon: 'rar', isShortcut: true, col: 1, row: 0, app: 'explorer', folderId: 'xy_01' },
      { id: 'xy-ue', label: 'UltraEdit-32', icon: 'editor', isShortcut: true, col: 1, row: 1, app: 'notepad', notepadFile: 'K314_核对清单.txt', notepadText: '01_二中原始资料  已归档\n02_星河网吧      已核对\n03_电台备份      已校对\n05_市医院病案    K314 车票根确认\n06_东河老火车站  待查 1999.03.13 票底\n' },
      { id: 'xy-cmd', label: '命令提示符', icon: 'cmd', isShortcut: true, col: 1, row: 2, app: 'cmd' },
      { id: 'xy-lan', domId: 'shortcut-lan', label: '飞鸽传书', icon: 'lan', isShortcut: true, col: 1, row: 3, app: 'lan' },
      { id: 'xy-qq', label: '腾讯QQ', icon: 'qq', isShortcut: true, col: 1, row: 4, app: 'qq' }
    ],
    filesystem: {
      rootFolderId: 'xy_01',
      folders: {
        xy_01: {
          id: 'xy_01',
          name: '01_二中原始资料',
          path: 'D:\\Archive\\01_二中原始资料',
          viewMode: 'details',
          files: [
            { id: 'xy01-1', name: '20041112_三号机房日志.txt', icon: 'txt', typeLabel: '文本文档', sizeKb: 14, modified: '2004-11-12 04:05', openApp: 'notepad' },
            { id: 'xy01-2', name: '20041115_设备转让单.jpg', icon: 'photo', typeLabel: 'JPEG 图像', sizeKb: 492, modified: '2004-11-15 09:30', photoSrc: './images/lab.jpg', photoDate: '2004-11-15' }
          ]
        },
        xy_02: {
          id: 'xy_02',
          name: '02_星河网吧',
          path: 'D:\\Archive\\02_星河网吧',
          viewMode: 'details',
          files: [
            { id: 'xy02-1', name: '20060818_贴吧快照.txt', icon: 'txt', typeLabel: '文本文档', sizeKb: 18, modified: '2006-08-19 02:10', openApp: 'notepad' }
          ]
        },
        xy_03: {
          id: 'xy_03',
          name: '03_电台备份',
          path: 'D:\\Archive\\03_电台备份',
          viewMode: 'details',
          files: [
            { id: 'xy03-1', name: '20081018_nodes_ini备份.txt', icon: 'txt', typeLabel: '文本文档', sizeKb: 6, modified: '2008-10-18 03:40', openApp: 'notepad' }
          ]
        },
        xy_readonly: {
          id: 'xy_readonly',
          name: '20041114_只读',
          path: 'D:\\Archive\\20041114_只读',
          viewMode: 'details',
          files: [
            { id: 'xyro-1', name: 'FERRY_0314_SHA1.txt', icon: 'txt', typeLabel: '文本文档', sizeKb: 2, modified: '2004-11-15 07:12', openApp: 'notepad' }
          ]
        },
        xy_thesis: {
          id: 'xy_thesis',
          name: '毕业设计',
          path: 'D:\\Study\\毕业设计',
          viewMode: 'details',
          files: [
            { id: 'xyth-1', name: '大学课程表_2009秋.xls', icon: 'xls', typeLabel: 'Microsoft Excel 工作表', sizeKb: 28, modified: '2009-09-04 14:20' },
            { id: 'xyth-2', name: '局域网日志完整性校验_终稿.doc', icon: 'doc', typeLabel: 'Microsoft Word 文档', sizeKb: 642, modified: '2010-05-18 22:11' }
          ]
        },
        xy_suhe: {
          id: 'xy_suhe',
          name: '苏禾的东西',
          path: 'C:\\Documents and Settings\\XuYan\\桌面\\苏禾的东西',
          viewMode: 'details',
          files: [
            { id: 'xysh-1', name: '末班车_2004试音带_原版.wav', icon: 'wav', typeLabel: '波形声音', sizeKb: 18420, modified: '2004-11-12 18:10', openApp: 'player' },
            { id: 'xysh-2', name: '橡皮和借书卡照片.jpg', icon: 'photo', typeLabel: 'JPEG 图像', sizeKb: 318, modified: '2004-11-16 19:02', photoSrc: './images/lab.jpg', photoDate: '2004-11-16' }
          ]
        }
      }
    },
    typingHabit: {
      speedMultiplier: 0.9,
      imeName: '智能 ABC　标准',
      baseTremor: 0
    }
  }
}
