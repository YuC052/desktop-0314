import { useStage } from '../context'
import { Icon } from '../xp/Icon'
import { XPWindow } from '../xp/Window'

export function DialupWindow() {
  const { s, store, d } = useStage()
  const du = s.dialup

  return (
    <XPWindow id="dialup" title={du.title ?? '163 拨号网络 - 东河旧邮电局三楼'} fixed>
      <div className="du-body" id="dialup-panel">
        <div className="du-head">
          <div className="du-icon-box inset">
            <Icon name="dialup" size={34} />
          </div>
          <div className="du-meta">
            <strong>连接到 163 东河邮电专线</strong>
            <span>调制解调器：USR 56K Voice INT (COM1)</span>
          </div>
        </div>
        <div className="du-rows inset">
          <div className="du-row"><span>拨号号码：</span><code>{du.number}</code></div>
          <div className="du-row"><span>席位账号：</span><code>{du.user}</code></div>
          <div className="du-row">
            <span>连接状态：</span>
            <b id="dialup-status" className={du.connected ? 'du-ok' : 'du-dialing'}>{du.status}</b>
          </div>
        </div>
        <div className="du-led-bar">
          <span className={'du-led' + (du.step >= 1 ? ' on' : '')}><i />TX 发送</span>
          <span className={'du-led' + (du.step >= 2 ? ' on' : '')}><i />RX 载波</span>
          <span className={'du-led' + (du.connected ? ' ok' : '')}><i />CD 接通</span>
          <button
            className="classic du-btn"
            onClick={() => {
              d.audio.play('click', true)
              store.close('dialup')
            }}
          >
            {du.connected ? '转入终端' : '取消'}
          </button>
        </div>
      </div>
    </XPWindow>
  )
}
