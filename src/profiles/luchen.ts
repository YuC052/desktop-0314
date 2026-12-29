import type { DesktopProfile } from '../desktop/profiles'
import { asProfile, asSelfProfile } from './characters'

/**
 * 陆沉（夜班DJ阿沉）个人/工作混杂桌面配置
 * 长期熬夜、音频与日常交织：Cool Edit Pro、千千静听、广告录音与给母亲的提醒。
 */
export function createLuchenProfile(): DesktopProfile {
  return {
    id: 'luchen-2008',
    ownerId: 'luchen',
    ownerLabel: '陆沉（夜班DJ阿沉）',
    machineLabel: '广电塔演播室B · 陆沉值班机',
    year: '2008',
    kind: 'personal',
    wallpaper: './images/wall-s3.jpg',
    wallpaperTint: '#0d1524',
    startUser: '陆沉 (夜班DJ阿沉)',
    machineBadge: '陆沉值班机 · FM 93.14',
    me: asSelfProfile('luchen', {
      displayName: '陆沉（夜班DJ阿沉）',
      signature: '00:00-04:00 午夜档，醒着的都来点首歌。',
      status: '在线',
      ip: '10.14.4.17',
      location: '东河广电塔 演播室B'
    }),
    qqTitle: '腾讯QQ 2008',
    groups: [
      {
        name: '电台同事',
        friends: [
          {
            id: 'xiaozhou_dj',
            nick: '早班小郑',
            remark: '郑凯（早高峰主播）',
            number: '80194420',
            face: 'boy',
            status: '离线',
            signature: '明早六点交接，别忘填播出表',
            ip: '10.14.4.12',
            location: '东河广电塔'
          }
        ]
      },
      {
        name: '听众与联系',
        friends: [
          asProfile('zhouyu', { id: 'zhouyu', status: '在线', signature: '最后一班车，留个座。' }),
          asProfile('xuyan', { id: 'xuyan', status: '在线', signature: '二中 17 号机备份核对' }),
          asProfile('guming', { id: 'guming', status: '离开', signature: '市医院夜班' })
        ]
      },
      {
        name: '家里人',
        friends: [
          {
            id: 'lu_mom',
            nick: '吉祥如意',
            remark: '妈',
            number: '61048829',
            face: 'flower',
            status: '离线',
            signature: '熬完夜早点吃早饭',
            ip: '218.76.50.11',
            location: '东河市 电信'
          }
        ]
      }
    ],
    shortcuts: [
      { id: 'lc-req', label: '今晚点歌', icon: 'folder', col: 0, row: 0, app: 'explorer', folderId: 'lc_requests' },
      { id: 'lc-mail', label: '听众来信', icon: 'mail', col: 0, row: 1, app: 'mail' },
      { id: 'lc-ad', label: '广告_最终版2.wav', icon: 'wav', col: 0, row: 2, app: 'station' },
      { id: 'lc-demo', label: '试音_不要播', icon: 'folder', col: 0, row: 3, app: 'explorer', folderId: 'lc_demos' },
      { id: 'lc-pay', label: '工资明细.xls', icon: 'xls', col: 0, row: 4, app: 'notepad', notepadFile: '工资明细.xls', notepadText: '2008年10月夜班补助核对\n底薪：1450\n凌晨档补贴：320\n水电房租：-480\n' },
      { id: 'lc-mom', label: '给妈打电话.txt', icon: 'notepad', col: 0, row: 5, app: 'notepad', notepadFile: '给妈打电话.txt', notepadText: '下周三降温，记得给妈打电话说蓝毛衣袖口不扎了。\n' },
      { id: 'lc-ce', label: 'Cool Edit Pro', icon: 'audio', isShortcut: true, col: 1, row: 0, app: 'station' },
      { id: 'lc-tt', label: '千千静听', icon: 'player', isShortcut: true, col: 1, row: 1, app: 'player' },
      { id: 'lc-qq', label: '腾讯QQ', icon: 'qq', isShortcut: true, col: 1, row: 2, app: 'qq' }
    ],
    filesystem: {
      rootFolderId: 'lc_requests',
      folders: {
        lc_requests: {
          id: 'lc_requests',
          name: '今晚点歌',
          path: 'D:\\Radio_9314\\今晚点歌',
          viewMode: 'details',
          files: [
            { id: 'lcr-1', name: '20081018_节目排班表.xls', icon: 'xls', typeLabel: 'Microsoft Excel 工作表', sizeKb: 44, modified: '2008-10-18 00:15' },
            { id: 'lcr-2', name: '广告_旧家电回收_15s.wav', icon: 'wav', typeLabel: '波形声音', sizeKb: 2640, modified: '2008-10-16 23:40' }
          ]
        },
        lc_demos: {
          id: 'lc_demos',
          name: '试音_不要播',
          path: 'D:\\Radio_9314\\试音_不要播',
          viewMode: 'details',
          files: [
            { id: 'lcd-1', name: '末班车_2004二中试音带.wav', icon: 'wav', typeLabel: '波形声音', sizeKb: 18420, modified: '2008-10-16 03:14' }
          ]
        }
      }
    },
    typingHabit: {
      speedMultiplier: 0.98,
      imeName: '智能 ABC　标准',
      baseTremor: 0
    }
  }
}
