import { useLayoutEffect, useRef } from 'react'
import { useStage } from '../context'
import { XPWindow } from '../xp/Window'
import { Icon } from '../xp/Icon'

export function MailClient() {
  const { assets, s, store, d } = useStage()
  const preview = useRef<HTMLDivElement>(null)
  const items = s.mail.items
  const selected = items.find(m => m.id === s.mail.selectedId) ?? items[0]
  const unreadCount = items.filter(m => m.unread).length
  const folder = assets.mail?.folder ?? '收件箱'
  const clientTitle = assets.mail?.clientTitle ?? 'Outlook Express'
  const account = assets.mail?.account ?? clientTitle

  useLayoutEffect(() => {
    if (preview.current) preview.current.scrollTop = 0
  }, [s.mail.selectedId, s.windows.mail.open, s.windows.mail.mini])

  function openAttachment() {
    if (!selected?.openApp) return
    store.open(selected.openApp)
    d.audio.play('click', true)
  }

  return (
    <XPWindow id="mail" title={`${folder} - ${clientTitle}`}>
      <div className="mail-menu tool-row">
        <i className="grip" />
        {['文件(F)', '编辑(E)', '查看(V)', '工具(T)', '邮件(M)', '帮助(H)'].map(label => (
          <button key={label} onClick={() => { if (label === '文件(F)') store.close('mail') }}>{label}</button>
        ))}
      </div>
      <div className="mail-tools tool-row">
        <i className="grip" />
        <button onClick={() => store.open('qq')}><Icon name="mail" size={20} />创建邮件</button>
        <button onClick={() => store.open('ie')}><Icon name="refresh" size={20} />发送/接收</button>
        <i className="divider" />
        <button onClick={() => store.error(clientTitle, '服务器拒绝删除归档记录。')}><Icon name="stop" size={19} />删除</button>
        <span className="mail-account">{account}</span>
      </div>
      <div className="mail-layout">
        <aside className="mail-folders inset">
          <div className="mail-tree-title">本地文件夹</div>
          <div className="mail-folder on"><Icon name="mail" size={14} />{folder} <b>({unreadCount})</b></div>
          <div className="mail-folder"><Icon name="folder" size={14} />发件箱</div>
          <div className="mail-folder"><Icon name="note" size={14} />草稿 (1)</div>
          <div className="mail-folder"><Icon name="trash" size={14} />已删除邮件</div>
        </aside>
        <div className="mail-right">
          <div className="mail-list inset" id="mail-list">
            <table>
              <thead>
                <tr>
                  <th style={{ width: '24%' }}>发件人</th>
                  <th style={{ width: '48%' }}>主题</th>
                  <th style={{ width: '28%' }}>接收时间</th>
                </tr>
              </thead>
              <tbody>
                {items.map(m => {
                  const active = selected?.id === m.id
                  return (
                    <tr
                      key={m.id}
                      id={'mail-' + m.id}
                      className={[active ? 'selected' : '', m.unread ? 'unread' : '', m.eerie ? 'eerie' : ''].filter(Boolean).join(' ')}
                      onClick={() => store.patch({
                        mail: {
                          selectedId: m.id,
                          items: items.map(item => item.id === m.id ? { ...item, unread: false } : item)
                        }
                      })}
                    >
                      <td>{m.from}</td>
                      <td>{m.subject}</td>
                      <td>{m.date}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="mail-preview inset" id="mail-preview" ref={preview}>
            {selected ? (
              <>
                <div className="mail-headers">
                  <div><b>发件人：</b><span>{selected.from} &lt;{selected.fromAddr}&gt;</span></div>
                  <div><b>收件人：</b><span>{selected.to}</span>　<b>日期：</b><span>{selected.date}</span></div>
                  <div><b>主　题：</b><strong className={selected.eerie ? 'eerie-text' : ''}>{selected.subject}</strong></div>
                  {selected.attachment && (
                    <div className="mail-attach-row">
                      <b>附　件：</b>
                      <button id="mail-attach" className="mail-attach-btn" onClick={openAttachment}>
                        <Icon name={selected.openApp === 'notepad' ? 'notepad' : 'viewer'} size={15} />
                        {selected.attachment}
                      </button>
                    </div>
                  )}
                </div>
                <div className="mail-body">
                  {selected.body.map((line, i) => <p key={i}>{line}</p>)}
                </div>
              </>
            ) : (
              <div className="mail-empty">当前文件夹暂无邮件。</div>
            )}
          </div>
        </div>
      </div>
      <div className="mail-status">
        <span>共 {items.length} 封邮件，{unreadCount} 封未读</span>
        <span>POP3 / SMTP · 东河本地镜像</span>
      </div>
    </XPWindow>
  )
}
