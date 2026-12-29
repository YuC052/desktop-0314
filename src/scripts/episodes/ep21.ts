import type { Episode, Show } from '../../engine/types'
import { buildEp21Assets } from '../season6'

/**
 * 第六季 EP21（S06E01）· 《每次只能听一边》
 * 时间：2011 年 1 月 7 日（主视角：许言 XP 笔记本 ↔ 东河旧邮电局三楼 Windows 98 终端）
 * 严格按 60 秒六幕分镜：
 * 1. 00–12s 寄了五十六天：许言 XP 桌面与「苏禾的东西」→ 周宇问钥匙 → 邮包 56 条「收件人已代收」向上翻到 2010-11-12 → 接通 QQ 语音
 * 2. 12–21s 旧邮电局三楼：锁舌声切灰底 Win98 → 163 拨号+双按键音 → 超级终端左右双栏「实时线路 2011 / 当班记录 1999」值班员皆为沈砚（停 2 秒+）
 * 3. 21–27s 给家里.wav：外放语音保持接通 → 调出「2006_未接转存\给家里.wav」→ 单录音编号 + 8秒标尺4秒接缝 +「送出 / 来话」二选一
 * 4. 27–35s 送出（满 8 秒）：0–4s 女声「妈，到站了」→ 第 4 秒男声轻清嗓子「嗯，收到了」→ 第 8 秒咔哒断线
 * 5. 35–45s 来话（2 秒换边 + 满 8 秒）：静半秒 → 挪到「来话」标尺归零 → 满 8 秒回铃音经过第 4 秒无事发生 → 第 8 秒状态栏仍写「未接」
 * 6. 45–60s 03:14：切回许言笔记本 → 周宇闪头像「刚才那声“嗯”，是我。」→ 右下角时钟跳 03:14 → 终端列出 2006/2008/2009 三轨清嗓子重合合响一声 → 停两秒+留机房风扇声
 */
export const ep21Show: Show = {
  assets: buildEp21Assets(),
  initial: {
    clock: '03:09',
    date: '2011年1月7日 星期五',
    windows: ['qq'],
    playing: false,
    friend: 'zhouyu',
    page: 'parcel',
    messages: []
  },
  scenes: [
    {
      title: '寄了五十六天',
      duration: 12000,
      actions: [
        // 00–06s: Xu Yan's 2011 XP laptop (deep-blue campus wallpaper, numbered folders + "苏禾的东西", QQ "许言（零点自习室）")
        ['wait', 1400],
        ['move', '#shortcut-suhe-folder', 550],
        ['alert', { from: 'zhouyu', time: '03:09', text: '老许，陈老师寄的那把钥匙，今天才到？' }],
        ['wait', 480],
        ['move', '#tray-qq', 420],
        ['click'],
        ['chat', 'zhouyu'],
        ['wait', 2750],
        // 06–12s: Switch to open China Post parcel query ("邮电三楼", 2010-11-12, 56 records), scroll UP while right column stays "收件人已代收"
        ['open', 'ie'],
        ['scroll', 1400, 0],
        ['clock', '03:10'],
        ['wait', 720],
        ['scroll', 0, 2400],
        ['move', '#parcel-earliest', 600, 0.72, 0.5],
        ['wait', 1050],
        ['sound', 'qq'],
        ['voiceCall', { withLabel: '周宇（听雨）', speakerOut: false, connected: true }],
        ['wait', 1100]
      ]
    },
    {
      title: '旧邮电局三楼',
      duration: 9000,
      actions: [
        // 12–21s: Door latch click -> gray Windows 98 desktop -> 163 dialup + 2 short keypad tones -> HyperTerminal 2011/1999 both "沈砚"
        ['sound', 'lock'],
        ['blackout', true],
        ['wait', 280],
        ['osTheme', 'win98'],
        ['close', 'qq'],
        ['close', 'chat'],
        ['close', 'ie'],
        ['voiceCall', { withLabel: '周宇（听雨）', speakerOut: true, connected: true }],
        ['postofficeUpdate', { mode: 'hyperterm', callStatus: '163 专线已接通' }],
        ['open', 'postoffice'],
        ['open', 'dialup'],
        ['blackout', false],
        ['sound', 'dialup163'],
        ['dialupUpdate', { status: '正在拨号 163（东河旧邮电局三楼）…', connected: false, step: 1 }],
        ['wait', 1100],
        ['dialupUpdate', { status: '正在验证端口（第 17 路转报席）…', connected: false, step: 2 }],
        ['wait', 950],
        ['dialupUpdate', { status: '已连接 · 33.6 Kbps 东河环网', connected: true, step: 3 }],
        ['wait', 650],
        ['close', 'dialup'],
        ['open', 'postoffice'],
        ['focus', '#postoffice', 1.14, 620, 'out'],
        // Hold >2 full seconds on 实时线路 2011 / 当班记录 1999 both showing 沈砚
        ['wait', 4100],
        ['reset', 550]
      ]
    },
    {
      title: '给家里.wav',
      duration: 6000,
      actions: [
        // 21–27s: Speaker-out voice call stays active; load 2006_未接转存\给家里.wav with single ID & 8s ruler / 4s splice
        ['clock', '03:11'],
        ['move', '#shortcut-po-archive', 540],
        ['click', 'double'],
        ['postofficeUpdate', {
          mode: 'dualear',
          channel: null,
          playhead: 0,
          caption: '已载入：D:\\2006_未接转存\\给家里.wav（单通道试听：一次只能选一边）',
          callStatus: '就绪 · 单通道'
        }],
        ['open', 'postoffice'],
        ['wait', 1500],
        ['focus', '#postoffice', 1.14, 580, 'out'],
        ['wait', 2150],
        ['move', '#po-btn-send', 580, 0.92, 0.86],
        ['wait', 160],
        ['click']
      ]
    },
    {
      title: '送出',
      duration: 8000,
      actions: [
        // 27–35s (full 8.0s): Girl "妈，到站了。" -> exact 00:04 male throat-clear + "嗯，收到了。" -> 00:08 click disconnect
        ['postofficeUpdate', {
          channel: 'send',
          playhead: 0,
          caption: '[送出] 女声：“妈，到站了。”',
          callStatus: '送出播放中'
        }],
        ['sound', 'voiceGirl'],
        ['postofficePlayhead', 4, 4000],
        ['sound', 'throatEn'],
        ['postofficeUpdate', {
          playhead: 4,
          caption: '[送出 · 00:04] 男声（轻清嗓子）：“嗯，收到了。”',
          callStatus: '00:04 应答接入'
        }],
        ['postofficePlayhead', 8, 3950],
        ['sound', 'hangup'],
        ['postofficeUpdate', {
          playhead: 8,
          caption: '[送出 · 00:08] 咔哒——断线。',
          callStatus: '00:08 断线'
        }]
      ]
    },
    {
      title: '来话',
      duration: 10000,
      actions: [
        // 35–37s (2.0s switch): 0.6s silence -> move to 来话 -> reset ruler to 0 with same recording ID
        ['wait', 600],
        ['move', '#po-btn-recv', 640, 0.92, 0.86],
        ['click'],
        ['postofficeUpdate', {
          channel: 'recv',
          playhead: 0,
          caption: '[来话] 标尺归零 · 录音编号仍为 REC-19990313-0314-17',
          callStatus: '未接'
        }],
        ['wait', 631],
        // 37–45s (full 8.0s): Steady ringback only -> crosses 00:04 splice with nothing happening -> status stays 未接
        ['sound', 'ringback8s'],
        ['postofficeUpdate', {
          channel: 'recv',
          playhead: 0,
          caption: '[来话] 嘟——　嘟——（只有回铃音）',
          callStatus: '未接'
        }],
        ['postofficePlayhead', 4, 4000],
        ['postofficeUpdate', {
          playhead: 4,
          caption: '[来话 · 00:04] 经过第 4 秒接缝——什么都没有发生',
          callStatus: '未接'
        }],
        ['postofficePlayhead', 8, 3950],
        ['postofficeUpdate', {
          playhead: 8,
          caption: '[来话 · 00:08] 回铃结束。始终无人接听。',
          callStatus: '未接'
        }]
      ]
    },
    {
      title: '03:14',
      duration: 15000,
      actions: [
        // 45–51s: Cut back to Xu Yan's XP laptop; Zhou Yu's avatar flashes -> "刚才那声“嗯”，是我。"
        ['reset', 0],
        ['osTheme', 'xp'],
        ['close', 'postoffice'],
        ['open', 'qq'],
        ['clock', '03:13'],
        ['alert', { from: 'zhouyu', time: '03:13', text: '刚才那声“嗯”，是我。' }],
        ['wait', 880],
        ['move', '#friend-zhouyu', 460],
        ['click', 'double'],
        ['chat', 'zhouyu'],
        ['wait', 4200],
        // 51–60s: Taskbar clock jumps to 03:14 -> 2006/2008/2009 waveforms align on throat-clear -> ONE sound -> >2s room fan hum
        ['clock', '03:14'],
        ['sound', 'click'],
        ['wait', 850],
        ['osTheme', 'win98'],
        ['close', 'qq'],
        ['close', 'chat'],
        ['postofficeUpdate', {
          mode: 'compare',
          visibleNodes: 1,
          nodesAligned: false,
          caption: '检索历史节点：2006 星河网吧…',
          callStatus: '03:14 比对中'
        }],
        ['open', 'postoffice'],
        ['wait', 920],
        ['sound', 'key'],
        ['postofficeUpdate', {
          visibleNodes: 2,
          caption: '检索历史节点：2006 星河网吧 / 2008 午夜电台…'
        }],
        ['wait', 920],
        ['sound', 'key'],
        ['postofficeUpdate', {
          visibleNodes: 3,
          caption: '检索历史节点：2006 星河网吧 / 2008 午夜电台 / 2009 市医院'
        }],
        ['wait', 950],
        ['sound', 'throatSingle'],
        ['postofficeUpdate', {
          visibleNodes: 3,
          nodesAligned: true,
          caption: '三条波形清嗓子片段严丝合缝 · 合起来只响一声。',
          callStatus: '03:14 三轨重合'
        }],
        ['wait', 1100],
        ['sound', 'fan'],
        ['wait', 3600]
      ]
    }
  ]
}

export const ep21: Episode = {
  id: 'ep21',
  code: 'EP21',
  season: 6,
  seasonTitle: '旧邮电局的两个耳朵',
  era: '2011 / 1999',
  title: '每次只能听一边',
  tagline: '许言 XP 切旧邮电局 Win98 · 56天代收 · 送出/来话 8 秒双边试听 · 03:14 三轨清嗓子重合',
  aliases: ['s6e01'],
  show: ep21Show
}
