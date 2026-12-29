import type { Episode, Show } from '../../engine/types'
import { buildEp23Assets } from '../season6'

/**
 * 第六季 EP23（S06E03）· 《有人替你值夜》
 * 时间：1999 年 3 月 14 日 03:11 → 03:14（东河旧邮电局三楼 · 第 17 路转报席）
 * 桌面主人：沈砚（渡口值班员） · Windows 98 · OICQ 99b
 * 全片 1.00 倍原景（零放大）、单鼠标（纯白鼠标，第 4 幕起完全静止）、pace = 0.72 一次输入零退格：
 * 1. 00–08s 第四十一遍：承接 EP22 结尾汇总，回退至 03:11；给家里.wav 播完 40→41，白鼠标 2 秒内关闭循环播放；传真走纸出现市医院内科通知单（0714-314017 / 1999-03-13 06:47 / 沈砚）
 * 2. 08–18s 没发出去的三个字：03:12 OICQ 托盘小喇叭闪动，陈老师问“告诉宁宁了吗？”；沈砚未回，切至“宁宁（女儿）”一次输入“妈走了”，停在发送按钮；终端提示音响起，切回转报程序，三字留在草稿框不删不改不发
 * 3. 18–31s 只保留这一条行不行：03:13 试验设置（当前选中 0714-314017），找不到收件人时改为“沿用上次有效应答”，先选“仅本分机”现灰字提示“本分机设置仅本次有效，03:14 断电后还原。”；停顿片刻陈老师来信“那别人的电话没接，也算接了？”；不回，改选“整张试验表（断电保留）”保存，整张表逐行被选中
 * 4. 31–41s 接到了：满负荷试验灯亮，并排显示“话筒输入（未接入）”与“线路回放”双电平表；白鼠标停在终端旁空白处此后不再移动；玻璃三下等距轻敲、椅脚蹭地、女声问“爸，那我妈接到了吗？”、停一拍、沈砚轻吸一口气答“接到了。”（房间真实人声，两表均不动）
 * 5. 41–51s 第二次回答：03:14 转报主机重启、Win98 保持运行，短暂断线恢复，临时数据复原而整张试验表规则保留；值班电话响一声，听筒传来完全相同的含呼吸声“接到了。”（窄频电话质感），仅“线路回放”电平表跳动，话筒输入依旧为零且未接入
 * 6. 51–60s 交班：陈老师发来“老沈，我来换你。”；停顿后本机一侧无打字、无键盘音、无点击直接出现“这边我值。你把门关好。”，署名、聊天记录与静止白鼠标同框，留三秒以上机房风扇声收尾
 */
export const ep23Show: Show = {
  assets: buildEp23Assets(),
  initial: {
    osTheme: 'win98',
    clock: '03:14',
    date: '1999年3月14日 星期日',
    windows: ['postoffice'],
    playing: false,
    friend: 'chen',
    page: 'forum',
    messages: []
  },
  scenes: [
    {
      title: '第四十一遍',
      duration: 8000,
      actions: [
        // 承接 EP22 最后的汇总页面，随即打开回放并回退至 03:11
        ['wait', 650],
        ['sound', 'click'],
        ['clock', '03:11'],
        ['postofficeUpdate', {
          subMode: 'loopback',
          replayTime: '03:11',
          playhead: 7.1,
          playCount: 40,
          loopEnabled: true,
          faxVisible: false,
          faxFeed: 0,
          callStatus: '回放 03:11 · 循环播放中'
        }],
        ['sound', 'voiceShortTail'],
        ['postofficePlayhead', 8.0, 740],
        ['postofficeUpdate', {
          playhead: 8.0,
          playCount: 41,
          callStatus: '给家里.wav · 完整播放 41 次'
        }],
        // 白鼠标关闭循环播放（动作控制在两秒内）
        ['move', '#po-btn-loop', 520, 0.5, 0.5],
        ['click'],
        ['postofficeUpdate', {
          loopEnabled: false,
          callStatus: '循环播放已关闭'
        }],
        ['wait', 360],
        // 传真机走纸，出现市医院内科通知单（无放大、无恐怖音效、留足阅读时间）
        ['sound', 'faxFeed'],
        ['postofficeUpdate', {
          faxVisible: true,
          faxFeed: 0,
          callStatus: '传真接收 · 市医院内科通知单'
        }],
        ['postofficeFax', 1, 780],
        ['move', '#po-fax-bay', 360, 0.96, 0.92],
        ['wait', 4260]
      ]
    },
    {
      title: '没发出去的三个字',
      duration: 10000,
      actions: [
        ['clock', '03:12'],
        ['postofficeUpdate', { replayTime: '03:12' }],
        ['alert', { from: 'chen', time: '03:12', text: '告诉宁宁了吗？' }],
        ['wait', 760],
        ['move', '#tray-qq', 420, 0.5, 0.5],
        ['click'],
        ['chat', 'chen'],
        ['wait', 1580],
        // 未回复陈老师，打开联系人列表切换至“宁宁（女儿）”
        ['open', 'qq'],
        ['wait', 260],
        ['move', '#friend-shenning', 460, 0.5, 0.5],
        ['click', 'double'],
        ['chat', 'shenning'],
        ['close', 'qq'],
        ['wait', 380],
        ['move', '#draft', 320, 0.25, 0.45],
        // 一次输入“妈走了”，pace = 0.72，无退格
        ['type', [
          { spell: 'ma', words: ['妈', '吗', '马'], interval: 112, hold: 180 },
          { spell: 'zoule', words: ['走了', '走乐'], interval: 108, hold: 210 }
        ], 0.72],
        ['move', '#send', 480, 0.5, 0.5],
        // 鼠标停在发送按钮上
        ['wait', 1950],
        // 终端提示音响起，切回转报程序；三个字留在草稿框，不删不改不发
        ['sound', 'termBeep'],
        ['postofficeUpdate', { callStatus: '转报试验设置待确认' }],
        ['wait', 360],
        ['move', '#task-postoffice', 480, 0.5, 0.5],
        ['click'],
        ['open', 'postoffice'],
        ['wait', 650]
      ]
    },
    {
      title: '只保留这一条行不行',
      duration: 13000,
      actions: [
        ['clock', '03:13'],
        ['postofficeUpdate', {
          subMode: 'trial',
          replayTime: '03:13',
          trialRule: 'return',
          trialScope: 'single',
          trialHintVisible: false,
          trialSaved: false,
          trialAffectedRows: 1,
          callStatus: '试验设置 · 0714-314017'
        }],
        ['wait', 980],
        // 将“找不到收件人时”由“退给来话人”改为“沿用上次有效应答”
        ['move', '#po-rule-reuse', 500, 0.5, 0.5],
        ['click'],
        ['postofficeUpdate', {
          trialRule: 'reuse',
          callStatus: '找不到收件人时：沿用上次有效应答'
        }],
        ['wait', 720],
        // 首先选择“仅本分机”，窗口底部出现灰色系统提示
        ['move', '#po-scope-single', 460, 0.5, 0.5],
        ['click'],
        ['postofficeUpdate', {
          trialScope: 'single',
          trialHintVisible: true,
          callStatus: '仅本分机（03:14 断电后还原）'
        }],
        ['wait', 1720],
        // 白鼠标移至“整张试验表（断电保留）”并停顿片刻
        ['move', '#po-scope-all', 620, 0.5, 0.5],
        ['wait', 820],
        // 陈老师发来消息，沈砚没有回答
        ['alert', { from: 'chen', time: '03:13', text: '那别人的电话没接，也算接了？' }],
        ['oicqToast', { from: 'chen', time: '03:13', text: '那别人的电话没接，也算接了？' }],
        ['wait', 2280],
        // 依然改为“整张试验表”并点击保存
        ['click'],
        ['postofficeUpdate', {
          trialScope: 'all',
          callStatus: '整张试验表（断电保留）'
        }],
        ['wait', 600],
        ['move', '#po-trial-save', 520, 0.5, 0.5],
        ['wait', 360],
        ['click'],
        ['sound', 'relay'],
        ['postofficeUpdate', {
          trialSaved: true,
          trialAffectedRows: 1,
          callStatus: '正在写入整张试验表…'
        }],
        // 原本只有一行被选中的记录，逐渐变成整张表
        ['wait', 220],
        ['sound', 'key'],
        ['postofficeUpdate', { trialAffectedRows: 2 }],
        ['wait', 220],
        ['sound', 'key'],
        ['postofficeUpdate', { trialAffectedRows: 3 }],
        ['wait', 220],
        ['sound', 'key'],
        ['postofficeUpdate', { trialAffectedRows: 4 }],
        ['wait', 220],
        ['sound', 'key'],
        ['postofficeUpdate', {
          trialAffectedRows: 5,
          callStatus: '整张试验表已保存（断电保留）'
        }],
        ['wait', 1560]
      ]
    },
    {
      title: '接到了',
      duration: 10000,
      actions: [
        ['oicqToast', null],
        ['postofficeUpdate', {
          subMode: 'meters',
          fullLoadLed: true,
          hostState: 'online',
          micStatus: '未接入',
          lineStatus: '待机',
          micLevel: 0,
          lineLevel: 0,
          hostLog: [
            '03:13:48 满负荷试验指示灯已点亮',
            '规则生效：整张试验表 · 沿用上次有效应答（断电保留）'
          ],
          callStatus: '满负荷试验运行中'
        }],
        // 白色鼠标停在终端旁边的空白处，从这里开始直到片尾不再移动
        ['move', '#po-park-zone', 560, 0.5, 0.5],
        ['pointerFreeze', true],
        ['wait', 640],
        // 机房玻璃传来三下间隔相等的轻敲
        ['sound', 'glassTap3'],
        ['stageSub', '（机房玻璃传来三下轻敲）'],
        ['wait', 1550],
        // 椅脚轻轻蹭地
        ['sound', 'chairScrape'],
        ['stageSub', '（椅脚轻轻蹭地）'],
        ['wait', 760],
        // 女声隔着玻璃问
        ['sound', 'girlGlassAsk'],
        ['stageSub', '隔着玻璃的女声：“爸，那我妈接到了吗？”'],
        ['wait', 2450],
        // 停顿一拍
        ['stageSub', ''],
        ['wait', 760],
        // 沈砚轻吸一口气，房间内真实人声轻声回答；话筒未接入，两个电平表均不跳动
        ['sound', 'shenyanAnswerRoom'],
        ['stageSub', '沈砚（轻吸一口气）：“接到了。”'],
        ['wait', 2400]
      ]
    },
    {
      title: '第二次回答',
      duration: 10000,
      actions: [
        ['stageSub', ''],
        ['clock', '03:14'],
        ['sound', 'hostReboot'],
        // 03:14 转报主机重启，Win98 工作站保持运行，终端短暂断线
        ['postofficeUpdate', {
          portLabel: 'COM1 · 1999-03-14 · 重连中',
          replayTime: '03:14',
          hostState: 'restarting',
          lineStatus: '断线',
          micLevel: 0,
          lineLevel: 0,
          hostLog: [
            '03:14:00 转报主机断电重启…',
            '03:14:00 终端串口短暂断线（工作站保持运行）'
          ],
          callStatus: '转报主机重启中…'
        }],
        ['wait', 1560],
        // 恢复连接：试验表临时数据已复原，但整张试验表规则依然保留
        ['sound', 'click'],
        ['postofficeUpdate', {
          portLabel: 'COM1 · 1999-03-14 · NODE-01',
          hostState: 'restored',
          lineStatus: '就绪',
          hostLog: [
            '03:14:01 串口链路已恢复连接',
            '试验表临时数据：已复原',
            '整张试验表规则（断电保留）：依然有效'
          ],
          callStatus: '已恢复连接 · 规则保留'
        }],
        ['wait', 1650],
        // 值班电话响了一声
        ['sound', 'dutyRing1'],
        ['stageSub', '（值班电话响了一声）'],
        ['postofficeUpdate', {
          lineStatus: '来话接入',
          callStatus: '值班电话接入'
        }],
        ['wait', 1150],
        // 听筒传来完全相同的录音（含呼吸声，窄频质感），仅“线路回放”电平表跳动，话筒输入始终为零且未接入
        ['sound', 'shenyanAnswerPhone'],
        ['stageSub', '［听筒］“接到了。”'],
        ['postofficeUpdate', {
          lineStatus: '线路回放中',
          callStatus: '线路回放中（话筒未接入）'
        }],
        ['postofficeMeter', 'line', 28, 180],
        ['postofficeMeter', 'line', 14, 180],
        ['postofficeMeter', 'line', 8, 100],
        ['postofficeMeter', 'line', 78, 150],
        ['postofficeMeter', 'line', 24, 210],
        ['postofficeMeter', 'line', 86, 160],
        ['postofficeMeter', 'line', 28, 240],
        ['postofficeMeter', 'line', 72, 160],
        ['postofficeMeter', 'line', 18, 240],
        ['postofficeMeter', 'line', 0, 240],
        ['postofficeUpdate', {
          lineStatus: '回放结束',
          callStatus: '线路回放结束（话筒未接入）'
        }],
        ['wait', 2800]
      ]
    },
    {
      title: '交班',
      duration: 9000,
      actions: [
        ['stageSub', ''],
        ['message', { from: 'chen', time: '03:14', text: '老沈，我来换你。' }],
        ['chat', 'chen'],
        ['wait', 2250],
        // 无打字过程、无键盘音、无点击发送、鼠标保持重启前静止位置，本机一侧直接出现完整消息
        ['silentMessage', { from: 'me', to: 'chen', time: '03:14', text: '这边我值。你把门关好。' }],
        ['wait', 1150],
        // 保留至少三秒机房风扇声结束
        ['sound', 'fan'],
        ['wait', 1950],
        ['sound', 'fan'],
        ['wait', 3550]
      ]
    }
  ]
}

export const ep23: Episode = {
  id: 'ep23',
  code: 'EP23',
  season: 6,
  seasonTitle: '旧邮电局的两个耳朵',
  era: '1999',
  title: '有人替你值夜',
  tagline: '1999 值夜实录 · 传真病故通知 · 未发出的“妈走了” · 整张试验表断电保留 · 话筒未接入却回放原声 · 静止鼠标下的交班回信',
  aliases: ['s6e03'],
  show: ep23Show
}
