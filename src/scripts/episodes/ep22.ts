import type { Episode, Show } from '../../engine/types'
import { buildEp22Assets } from '../season6'

/**
 * 第六季 EP22（S06E02）· 《我只跟我妈说》
 * 时间：1999 年 3 月 13 日 07:43 → 次日 1999 年 3 月 14 日 03:14（当班记录回放 · 第 17 路转报席）
 * 全片 1.00 倍原景拍摄（无推近），普通对话一遍打完无退格，单鼠标（白鼠标）冷静呈现：
 * 1. 00–08s 谁在值班：沿用 EP21 录音编号 REC-19990313-0314-17，Win98 终端 1999-03-13 07:43，第 17 路转报席 / 沈砚（渡口值班员）
 *    话务员：“找谁呀？” → 女孩：“我妈。别转给我爸。”
 * 2. 08–18s 让她说完：听筒搁柜台边，小车轱辘三短一长，标尺越过上集 00:04 继续往前走，完整录下带吸气声的原话
 *    女孩：“妈，到站了。先别告诉他我在哪儿。我安顿好了自己打来。”
 * 3. 18–28s 两个人都听见了：市医院内科分机占线 → 托盘闪动唤起 OICQ 99b → 沈砚一遍打完无退格发出，老陈劝把后头也放给她听
 * 4. 28–39s 少了一口气：退回“到站了”的“了”，往前挪两格截断，回听短版时吸气声消失且雨声缺 0.2 秒；勾选空段补齐至 8 秒，目录留「给家里.wav」与「宁宁原话.wav」
 * 5. 39–50s 他自己选的：纯白鼠标（无黑鼠标/无抖动/无解释字幕），回执并排「请代转」「本人确认」+原话「先别告诉他我在哪儿」；白鼠标掠过灰着的「自动接管」，改点「本人确认」，署名栏同步变为「签认人　沈砚」，在「保存」上停半秒后按下，继电器咔哒一声
 * 6. 50–60s 四十一遍：翻到次日 03:14，先显「送达成功」，再展开同一分机对齐记录（06:50 床旁电话已拆 / 07:43 收到来话，停留 >8s），慢半拍出现「给家里.wav 完整播放 41 次」，鼠标停住，留机房风扇声收尾
 */
export const ep22Show: Show = {
  assets: buildEp22Assets(),
  initial: {
    osTheme: 'win98',
    clock: '07:43',
    date: '1999年3月13日 星期六',
    windows: ['postoffice'],
    playing: false,
    friend: 'chen',
    page: 'forum',
    messages: []
  },
  scenes: [
    {
      title: '谁在值班',
      duration: 8000,
      actions: [
        ['wait', 480],
        ['sound', 'operator1999'],
        ['postofficeUpdate', {
          callStatus: '省城转接台接入',
          lineNote: '省城长途转接台 → 第 17 路转报席（录音编号 REC-19990313-0314-17）',
          caption: '话务员：“找谁呀？”'
        }],
        ['wait', 2020],
        ['postofficeUpdate', {
          callStatus: '来话转接请求',
          caption: '女孩：“我妈。别转给我爸。”'
        }],
        ['wait', 5200]
      ]
    },
    {
      title: '让她说完',
      duration: 10000,
      actions: [
        ['postofficeUpdate', {
          callStatus: '原始录音中（未截断）',
          lineNote: '听筒搁在柜台边 · 小车轱辘三短一长 · 细雨底噪连续',
          playhead: 0,
          breathVisible: false,
          caption: '[听筒搁在柜台边] 小车轱辘滚过三短一长……'
        }],
        ['sound', 'voiceGirlFull'],
        ['postofficePlayhead', 1.5, 1450],
        ['postofficeUpdate', {
          caption: '女孩：“妈，到站了。”'
        }],
        ['postofficePlayhead', 4.0, 2350],
        ['postofficeUpdate', {
          callStatus: '越过 00:04 接缝 · 继续录下后半句',
          breathVisible: true,
          caption: '女孩：“妈，到站了。”（轻吸一口气）“先别告诉他我在哪儿。”'
        }],
        ['postofficePlayhead', 7.4, 2850],
        ['postofficeUpdate', {
          caption: '女孩：“妈，到站了。先别告诉他我在哪儿。我安顿好了自己打来。”'
        }],
        ['postofficePlayhead', 10.5, 2200],
        ['wait', 950]
      ]
    },
    {
      title: '两个人都听见了',
      duration: 10000,
      actions: [
        ['sound', 'busyTone'],
        ['postofficeUpdate', {
          lineBusy: true,
          callStatus: '市医院内科分机占线',
          lineNote: '转接目标：市医院 内科病房分机（0714-314017） · 占线忙音'
        }],
        ['wait', 820],
        ['alert', { from: 'chen', time: '07:43', text: '老沈，是你闺女吧？' }],
        ['wait', 460],
        ['move', '#tray-qq', 440, 0.5, 0.5],
        ['click'],
        ['chat', 'chen'],
        ['wait', 860],
        ['move', '#draft', 320, 0.88, 0.68],
        // 一次打完直接发送，零退格，pace=0.72（原 ~4.4s 缩至 ~3.1s，保留自然快慢差）
        ['type', [
          { spell: 'tama', words: ['她妈', '他妈'], interval: 104, hold: 190 },
          { spell: 'ting', words: ['听', '停'], interval: 112, hold: 175 },
          { spell: 'yiju', words: ['一句', '依据'], interval: 96, hold: 170 },
          { spell: 'jiuneng', words: ['就能', '九能'], interval: 94, hold: 180 },
          { spell: 'fangxinle', words: ['放心了', '方心了'], interval: 92, hold: 185 },
          { literal: '。', interval: 110 }
        ], 0.72],
        ['move', '#send', 260, 0.88, 0.78],
        ['click'],
        ['send'],
        ['wait', 1080],
        ['message', { from: 'chen', time: '07:43', text: '那就连后头也放给她听。' }],
        ['wait', 2150]
      ]
    },
    {
      title: '少了一口气',
      duration: 11000,
      actions: [
        ['close', 'chat'],
        ['open', 'postoffice'],
        ['postofficeUpdate', {
          subMode: 'trim',
          lineBusy: false,
          playhead: 10.5,
          trimPoint: 10.5,
          nudgedSteps: 0,
          trimCut: false,
          rainGapMarked: false,
          padTo8s: false,
          breathVisible: true,
          callStatus: '录音剪辑 · 退回定位',
          lineNote: '录音剪辑台 · 原始长版 00:10.5（保留「宁宁原话.wav」）',
          caption: '正在退回“到站了”的“了”字处…',
          savedFiles: [
            { name: '宁宁原话.wav', duration: '00:10.5', tag: '完整长版（保留）', kept: true }
          ]
        }],
        ['wait', 320],
        ['sound', 'key'],
        ['postofficePlayhead', 4.1, 980],
        ['postofficeUpdate', {
          trimPoint: 4.1,
          caption: '停在“到站了”的“了”（00:04.1） · 后紧接吸气声'
        }],
        ['move', '#po-btn-nudge-left', 380, 0.88, 0.78],
        ['click'],
        ['postofficeUpdate', {
          playhead: 3.9,
          trimPoint: 3.9,
          nudgedSteps: 1,
          caption: '往前挪第 1 格（00:03.9）'
        }],
        ['wait', 180],
        ['click'],
        ['postofficeUpdate', {
          playhead: 3.7,
          trimPoint: 3.7,
          nudgedSteps: 2,
          caption: '往前挪第 2 格（00:03.7）'
        }],
        ['move', '#po-btn-stop', 340, 0.88, 0.78],
        ['click'],
        ['postofficeUpdate', {
          trimCut: true,
          breathVisible: false,
          rainGapMarked: true,
          playhead: 0,
          callStatus: '回听截断短版',
          caption: '[短版回听] 女孩：“妈，到站了。”（吸气声消失 · 雨声缺约 0.2 秒）'
        }],
        ['sound', 'voiceGirlCut'],
        ['postofficePlayhead', 4.4, 4350],
        ['move', '#po-chk-pad8', 420, 0.90, 0.5],
        ['click'],
        ['sound', 'key'],
        ['postofficeUpdate', {
          padTo8s: true,
          playhead: 8.0,
          callStatus: '已归档两份文件',
          caption: '已勾选「空段补齐至 8 秒」 · 目录存「给家里.wav」与「宁宁原话.wav」',
          savedFiles: [
            { name: '给家里.wav', duration: '00:08.0', tag: '截断补齐短版（待发）', active: true },
            { name: '宁宁原话.wav', duration: '00:10.5', tag: '完整长版（保留）', kept: true }
          ]
        }],
        ['move', '#po-file-list', 360, 0.94, 0.86],
        ['wait', 2800]
      ]
    },
    {
      title: '他自己选的',
      duration: 11000,
      actions: [
        // 纯白鼠标，无退格、无黑鼠标、无抖动、无解释字幕；回执并排「请代转」「本人确认」+原话「先别告诉他我在哪儿」
        ['postofficeUpdate', {
          subMode: 'receipt',
          receiptChoice: 'proxy',
          receiptSaved: false,
          callStatus: '回执待确认'
        }],
        ['wait', 1450],
        // 白鼠标经过灰着的「自动接管」指示灯，停一下
        ['move', '#po-auto-takeover', 860, 0.88, 0.5],
        ['wait', 1050],
        // 移回去点「本人确认」，下方署名栏同步从「待代转」变成「签认人　沈砚」
        ['move', '#po-radio-self', 860, 0.88, 0.78],
        ['click'],
        ['postofficeUpdate', {
          receiptChoice: 'self',
          callStatus: '本人确认 · 签认人 沈砚'
        }],
        ['wait', 1650],
        // 移至「保存」，停半秒以上（680ms）再按下，继电器咔哒一声
        ['move', '#po-btn-save', 880, 0.86, 0.78],
        ['wait', 680],
        ['click'],
        ['sound', 'relay'],
        ['postofficeUpdate', {
          receiptSaved: true,
          callStatus: '回执已保存'
        }],
        // 鼠标轻轻离开按钮停到右下角空位，不挡任何字，并在次日回放中保持静止
        ['move', '#po-receipt-foot', 460, 0.97, 0.90],
        ['wait', 2700]
      ]
    },
    {
      title: '四十一遍',
      duration: 10000,
      actions: [
        ['clock', '03:14'],
        ['sound', 'click'],
        ['postofficeUpdate', {
          subMode: 'delivery',
          portLabel: 'COM1 · 1999-03-14 · NODE-01',
          replayDate: '1999年3月14日',
          replayTime: '03:14',
          deliveryStage: 1,
          callStatus: '次日回放 · 送达成功'
        }],
        ['wait', 1450],
        ['sound', 'key'],
        ['postofficeUpdate', {
          deliveryStage: 2,
          callStatus: '市医院内科分机记录'
        }],
        ['wait', 2550],
        ['sound', 'click'],
        ['postofficeUpdate', {
          deliveryStage: 3,
          callStatus: '完整播放 41 次'
        }],
        ['sound', 'fan'],
        ['wait', 2200],
        ['sound', 'fan'],
        ['wait', 3650]
      ]
    }
  ]
}

export const ep22: Episode = {
  id: 'ep22',
  code: 'EP22',
  season: 6,
  seasonTitle: '旧邮电局的两个耳朵',
  era: '1999',
  title: '我只跟我妈说',
  tagline: '1999 当班记录回放 · 越过 00:04 听完原话 · 剪去一口气 · 沈砚本人确认 · 电话已拆却完整播放 41 次',
  aliases: ['s6e02'],
  show: ep22Show
}
