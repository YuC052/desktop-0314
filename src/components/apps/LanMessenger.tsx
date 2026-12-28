import { useLayoutEffect, useRef } from 'react'
import { useStage } from '../context'
import { XPWindow } from '../xp/Window'
import { Icon } from '../xp/Icon'

export function LanMessenger() {
  const { assets, s, store } = useStage()
  const hostsBox = useRef<HTMLDivElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const title = assets.lan?.title ?? '飞鸽传书 IPMSG 2004 - 局域网广播'
  const selfHost = assets.lan?.selfHost ?? 'LAB3-17 (10.14.0.17)'
  const onlineCount = s.lan.hosts.filter(h => h.online).length

  useLayoutEffect(() => {
    if (hostsBox.current) hostsBox.current.scrollTop = hostsBox.current.scrollHeight
  }, [s.lan.hosts.length, s.windows.lan.open, s.windows.lan.mini])

  useLayoutEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [s.lan.messages, s.windows.lan.open, s.windows.lan.mini])

  return (
    <XPWindow id="lan" title={title}>
      <div className="lan-toolbar tool-row">
        <i className="grip" />
        <button onClick={() => store.open('cmd')}><Icon name="lan" size={16} />刷新在线主机</button>
        <i className="divider" />
        <span className="lan-self">本机：{selfHost}</span>
        <span className="lan-count">在线 {onlineCount} 台</span>
      </div>
      <div className="lan-body">
        <div className="lan-hosts inset" id="lan-hosts" ref={hostsBox}>
          <table>
            <thead>
              <tr>
                <th style={{ width: '24%' }}>主机名</th>
                <th style={{ width: '24%' }}>用户 / 状态</th>
                <th style={{ width: '26%' }}>局域网 IP</th>
                <th style={{ width: '26%' }}>所属组</th>
              </tr>
            </thead>
            <tbody>
              {s.lan.hosts.map(h => (
                <tr key={h.id} id={'lan-host-' + h.id} className={[h.online ? 'on' : 'off', h.eerie ? 'eerie' : ''].filter(Boolean).join(' ')}>
                  <td><i className="lan-dot" />{h.host}</td>
                  <td>{h.user}</td>
                  <td><code>{h.ip}</code></td>
                  <td>{h.group}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="lan-log-head">
          <b>局域网广播与实时消息</b>
          <span>UDP 2425 / 端口 3140</span>
        </div>
        <div className="lan-log inset" id="lan-log" ref={log}>
          {s.lan.messages.length === 0 ? (
            <div className="lan-empty">正在监听局域网广播报文...</div>
          ) : (
            s.lan.messages.map((m, i) => (
              <article key={i} className={'lan-msg' + (m.eerie ? ' eerie' : '')}>
                <header>
                  <b>{m.fromHost}</b>
                  <span>({m.fromIp})</span>
                  <time>{m.time}</time>
                </header>
                <p>{m.text}</p>
              </article>
            ))
          )}
        </div>
      </div>
      <div className="lan-status">
        <span>广播模式：全机房强制弹窗</span>
        <span>已接收 {s.lan.messages.length} 条广播</span>
      </div>
    </XPWindow>
  )
}
