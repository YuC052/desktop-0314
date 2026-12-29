import type { Episode, Show } from '../../engine/types'
import { buildStationPublicProps } from '../season5'

/**
 * 第五季 EP18（S05E02）· 《请带好随身物品》
 * 视角：周宇（听雨）在东河老火车站调度室音频工作站核对 1999 站台底带与 2004 试音带
 * 对应《代收人》EP18：少半句 → 三孔对齐借条 → 两层声音与小车轱辘三短一长 → 苏禾飞鸽“听完再剪” → 8秒定长补齐 → 假装没看见的微颤鼠标
 */
const ep18Assets = buildStationPublicProps('zhouyu', '调度室音频台', {
  station: {
    mode: 'audio',
    title: 'Cool Edit Pro · 调度室音频核对台',
    terminal: 'STATION-AUDIO (10.14.6.17)',
    operator: '周宇（核对磁带）',
    leftTrack: 'L: 苏禾_2004二中试音带.wav',
    rightTrack: 'R: K314_1999站台原带.wav',
    audioSlow: false,
    audioSelectionStart: 0,
    audioSelectionEnd: 8,
    audioHatchedSilence: false,
    audioCaption: '广播：“下车的旅客，请带好自己的……”　（雨声后极轻一声）：“妈。”',
    audioSavedLabel: ''
  }
})

export const ep18Show: Show = {
  assets: ep18Assets,
  initial: {
    clock: '03:08',
    date: '2010年11月10日 星期三',
    windows: ['player', 'qq', 'station'],
    playing: true,
    friend: 'xuyan',
    page: 'news',
    messages: []
  },
  scenes: [
    {
      title: '少半句',
      duration: 8000,
      actions: [
        ['wait', 700],
        ['focus', '#player', 1.64, 720, 'slow'],
        ['wait', 2800],
        ['sound', 'noise'],
        ['wait', 1700],
        ['reset', 560]
      ]
    },
    {
      title: '对孔',
      duration: 10500,
      actions: [
        ['viewerMedia', {
          name: '1999_时刻表与录音借条_三孔对齐.jpg',
          date: '1999 / 2004',
          doc: { kind: 'timetable-1999', title: '时刻表与借条', showLoanSlip: false }
        }],
        ['open', 'viewer'],
        ['focus', '#photo-image', 1.38, 620, 'out'],
        ['wait', 1400],
        ['move', '#photo-image', 560, 0.86, 0.5],
        ['click'],
        ['viewerMedia', {
          name: '1999_时刻表与录音借条_三孔对齐.jpg',
          date: '经手人：陈建国',
          doc: { kind: 'timetable-1999', title: '时刻表与借条', showLoanSlip: true }
        }],
        ['focus', '#loan-slip', 1.62, 740, 'slow'],
        ['wait', 3400],
        ['reset', 560]
      ]
    },
    {
      title: '两层声音',
      duration: 10000,
      actions: [
        ['open', 'station'],
        ['clock', '03:10'],
        ['stationUpdate', { audioPlayhead: 0 }],
        ['focus', '#station-audio', 1.24, 620, 'out'],
        ['sound', 'cart'],
        ['stationUpdate', {
          audioCaption: '女声尚未开口，左右声道先后响起同一辆坏轱辘小车：三短、一长。'
        }],
        ['stationPlayhead', 2.8, 2400],
        ['sound', 'cart'],
        ['stationPlayhead', 3.8, 1800],
        ['wait', 1400],
        ['reset', 540]
      ]
    },
    {
      title: '别快进',
      duration: 10500,
      actions: [
        ['move', '#station-save-as', 620],
        ['wait', 520],
        ['open', 'lan'],
        ['lanHost', { id: 'suhe_2004', host: 'LAB3-17 (2004)', user: '苏禾（白鸽不回信）', ip: '10.14.0.17', group: '二中广播站', online: true, eerie: true }],
        ['lanMsg', { fromHost: 'LAB3-17 (2004)', fromIp: '10.14.0.17', time: '03:12', text: '听完再剪。陈老师教我的。', eerie: true }],
        ['clock', '03:12'],
        ['focus', '#lan', 1.46, 680, 'slow'],
        ['wait', 3200],
        ['reset', 560],
        ['open', 'station'],
        ['wait', 1200]
      ]
    },
    {
      title: '两个字',
      duration: 11000,
      actions: [
        ['stationUpdate', {
          audioSlow: true,
          audioPlayhead: 0,
          audioSelectionStart: 0,
          audioSelectionEnd: 4,
          audioHatchedSilence: false,
          audioCaption: '[0.5x 降速] 女孩借广播间电话：“劳驾，替我给家里捎句话……妈，到站了。”'
        }],
        ['play', true],
        ['focus', '#station-audio', 1.24, 620, 'out'],
        ['stationPlayhead', 4, 2800],
        ['play', false],
        ['sound', 'noise'],
        ['sound', 'heartbeat'],
        ['stationUpdate', {
          audioPlayhead: 4,
          audioSelectionStart: 0,
          audioSelectionEnd: 8,
          audioHatchedSilence: true,
          audioCaption: '前半段仅留“妈，到站了”；后半幅 00:04—00:08 被标为环境声空段补齐。'
        }],
        ['wait', 520],
        ['stationPlayhead', 8, 2800],
        ['wait', 1500],
        ['reset', 540]
      ]
    },
    {
      title: '入库',
      duration: 10000,
      actions: [
        ['clock', '03:14'],
        ['play', false],
        ['stationUpdate', {
          audioPlayhead: 8,
          audioHatchedSilence: true,
          audioSavedLabel: '自动归档：D:\\2006_未接转存\\给家里.wav　｜　定长 00:08　｜　已播放 1 次'
        }],
        ['focus', '#station-audio-saved', 1.44, 680, 'slow'],
        ['wait', 2100],
        ['reset', 580],
        // Psychological horror detail: Zhou Yu sees the impossible archive, pretends nothing happened,
        // and moves back to ordinary controls — while his hand trembles uncontrollably.
        ['tremor', 0.9],
        ['move', '#player', 1100],
        ['wait', 1600],
        ['move', '#station-open-slip', 1200],
        ['wait', 1500]
      ]
    }
  ]
}

export const ep18: Episode = {
  id: 'ep18',
  code: 'EP18',
  season: 5,
  seasonTitle: '东河老火车站',
  era: '2010',
  title: '请带好随身物品',
  tagline: '三孔对齐借条 · 坏轱辘三短一长 · 00:08 定长转存 · 假装无事的微颤鼠标',
  aliases: ['s5e02'],
  show: ep18Show
}
