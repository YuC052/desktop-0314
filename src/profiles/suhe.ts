import type { DesktopProfile } from '../desktop/profiles'
import { asProfile, asSelfProfile } from './characters'

/**
 * 苏禾（白鸽不回信）2004 个人桌面配置
 * 充满普通高三女生的生活气息：广播稿、歌词、作文、同学录。
 * 隐蔽伏笔：桌面停留在 2004 年，却安静躺着一个 2006 年创建的「星河17号机.lnk」。
 */
export function createSuheProfile(): DesktopProfile {
  return {
    id: 'suhe-2004',
    ownerId: 'suhe',
    ownerLabel: '苏禾（白鸽不回信）',
    machineLabel: '东河二中广播站 · 苏禾的电脑',
    year: '2004',
    kind: 'personal',
    wallpaper: './images/wall-s2.jpg',
    wallpaperTint: '#598bb8',
    startUser: '苏禾 (白鸽不回信)',
    machineBadge: '苏禾的桌面 · 2004',
    me: asSelfProfile('suhe', {
      displayName: '苏禾（白鸽不回信）',
      signature: '☆白鸽飞过屋顶☆ 谁借我橡皮记得还我呀~',
      status: '在线',
      ip: '10.14.0.17',
      location: '东河二中 校园广播站'
    }),
    qqTitle: '腾讯QQ 2004',
    groups: [
      {
        name: '广播站',
        friends: [
          asProfile('xuyan', { id: 'xuyan', status: '在线', signature: '晚自习在三号机房整理题库' }),
          asProfile('chen', { id: 'chen', status: '在线', signature: '三号机房值班' })
        ]
      },
      {
        name: '高三(4)班',
        friends: [
          {
            id: 'xiaochen',
            nick: '草莓味汽水',
            remark: '陈洁（同桌）',
            number: '22901483',
            face: 'girl',
            status: '离开',
            signature: '模拟考数学好难T_T',
            ip: '218.76.22.14',
            location: '东河市 电信'
          }
        ]
      }
    ],
    shortcuts: [
      { id: 'sh-fri', label: '星期五广播稿', icon: 'folder', col: 0, row: 0, app: 'explorer', folderId: 'sh_radio' },
      { id: 'sh-lrc', label: '歌词收集', icon: 'folder', col: 0, row: 1, app: 'explorer', folderId: 'sh_lyrics' },
      { id: 'sh-go', label: '毕业以后想去的地方', icon: 'folder', col: 0, row: 2, app: 'explorer', folderId: 'sh_places' },
      { id: 'sh-rec', label: '给许言的录音', icon: 'wav', col: 0, row: 3, app: 'player' },
      { id: 'sh-essay', label: '作文_我的理想.doc', icon: 'doc', col: 0, row: 4, app: 'notepad', notepadFile: '作文_我的理想.doc', notepadText: '我的理想\n高三（4）班 苏禾\n\n如果高考完能去省城念书，我想先去坐一次最早那班绿皮火车，看窗外的雾怎么散开。等以后工作了，最好还能在晚上的电台里给大家放歌……\n（未写完）' },
      { id: 'sh-secret', label: '不要打开！！', icon: 'notepad', col: 0, row: 5, app: 'notepad', notepadFile: '不要打开！！.txt', notepadText: '11月10日\n今天放学下雨，许言把伞借给我，自己淋着跑去机房了。明天早自习把橡皮和伞一起还他。\n' },
      { id: 'sh-anom', label: '星河17号机', icon: 'ie', isShortcut: true, col: 1, row: 5, title: '创建日期: 2006-08-17 03:14', app: 'ie', page: 'forum' }
    ],
    filesystem: {
      rootFolderId: 'sh_radio',
      folders: {
        sh_radio: {
          id: 'sh_radio',
          name: '星期五广播稿',
          path: 'C:\\Documents and Settings\\SuHe\\桌面\\星期五广播稿',
          viewMode: 'details',
          files: [
            { id: 'shr-1', name: '11月12日_放学点歌单.doc', icon: 'doc', typeLabel: 'Microsoft Word 文档', sizeKb: 22, modified: '2004-11-12 16:40' },
            { id: 'shr-2', name: '末班车_试音带.wav', icon: 'wav', typeLabel: '波形声音', sizeKb: 18420, modified: '2004-11-12 17:55', openApp: 'player' }
          ]
        },
        sh_lyrics: {
          id: 'sh_lyrics',
          name: '歌词收集',
          path: 'C:\\Documents and Settings\\SuHe\\桌面\\歌词收集',
          viewMode: 'details',
          files: [
            { id: 'shl-1', name: '孙燕姿_天黑黑.txt', icon: 'txt', typeLabel: '文本文档', sizeKb: 2, modified: '2004-09-14 21:10' },
            { id: 'shl-2', name: '末班车_抄词.txt', icon: 'txt', typeLabel: '文本文档', sizeKb: 1, modified: '2004-11-11 22:03' }
          ]
        },
        sh_places: {
          id: 'sh_places',
          name: '毕业以后想去的地方',
          path: 'C:\\Documents and Settings\\SuHe\\桌面\\毕业以后想去的地方',
          viewMode: 'details',
          files: [
            { id: 'shp-1', name: '省城书店地址.txt', icon: 'txt', typeLabel: '文本文档', sizeKb: 1, modified: '2004-10-08 20:14' },
            { id: 'shp-2', name: '海边火车票收藏.jpg', icon: 'photo', typeLabel: 'JPEG 图像', sizeKb: 280, modified: '2004-10-19 19:42', photoSrc: './images/wall-s2.jpg', photoDate: '2004-10-19' }
          ]
        }
      }
    },
    typingHabit: {
      speedMultiplier: 0.96,
      imeName: '智能 ABC　标准',
      baseTremor: 0
    }
  }
}
