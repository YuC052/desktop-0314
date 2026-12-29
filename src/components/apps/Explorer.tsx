import { formatFileSize, type FileIconKind, type VirtualFile } from '../../desktop/filesystem'
import { useStage } from '../context'
import { Icon, type IconKey } from '../xp/Icon'
import { XPWindow } from '../xp/Window'

function fileIconKey(kind: FileIconKind): IconKey {
  switch (kind) {
    case 'folder': return 'folder'
    case 'photo': return 'viewer'
    case 'doc': return 'doc'
    case 'txt': return 'notepad'
    case 'wav': return 'wav'
    case 'xls': return 'xls'
    case 'rar': return 'rar'
    case 'lnk': return 'ie'
    default: return 'pc'
  }
}

export function Explorer() {
  const { s, store, d } = useStage()
  const fs = s.explorer.filesystem
  const folder = fs?.folders[s.explorer.folderId]
  const files = folder?.files ?? []
  const selected = files.find(f => f.id === s.explorer.selectedId) ?? files[0]
  const viewMode = s.explorer.viewMode

  function selectFile(file: VirtualFile) {
    store.patch({ explorer: { ...s.explorer, selectedId: file.id } })
    d.audio.play('click', true)
  }

  function openFile(file: VirtualFile) {
    if (file.openFolderId) {
      store.openFolder(file.openFolderId)
      return
    }
    if (file.viewerDoc) {
      store.patch({ viewer: { name: file.name, date: file.captureDate ?? file.modified, doc: file.viewerDoc }, photo: { x: 0.5, y: 0.5, zoom: 1 } })
      store.open('viewer')
      return
    }
    if (file.photoSrc) {
      store.patch({ viewer: { name: file.name, src: file.photoSrc, date: file.photoDate ?? file.captureDate ?? file.modified }, photo: { x: 0.5, y: 0.5, zoom: 1 } })
      store.open('viewer')
      return
    }
    if (file.openApp === 'notepad' && file.textContent) {
      store.patch({ notepad: { file: file.name, text: file.textContent, typing: false } })
      store.open('notepad')
      return
    }
    if (file.openApp) {
      store.open(file.openApp)
    }
  }

  return (
    <XPWindow id="explorer" title={folder ? folder.name : '我的电脑'}>
      <div className="exp-menu tool-row">
        <i className="grip" />
        {['文件(F)', '编辑(E)', '查看(V)', '收藏(A)', '工具(T)', '帮助(H)'].map(label => (
          <button key={label} onClick={() => { if (label === '文件(F)') store.close('explorer') }}>{label}</button>
        ))}
      </div>
      <div className="exp-tools tool-row">
        <i className="grip" />
        <button onClick={() => { if (fs?.folders.desktop) store.openFolder('desktop') }}>
          <Icon name="back" size={18} />向上
        </button>
        <i className="divider" />
        <button
          className={viewMode === 'thumbnails' ? 'exp-btn-on' : ''}
          onClick={() => store.patch({ explorer: { ...s.explorer, viewMode: 'thumbnails' } })}
        >
          <Icon name="viewer" size={16} />缩略图
        </button>
        <button
          className={viewMode === 'details' ? 'exp-btn-on' : ''}
          onClick={() => store.patch({ explorer: { ...s.explorer, viewMode: 'details' } })}
        >
          <Icon name="notepad" size={16} />详细信息
        </button>
      </div>
      <div className="address tool-row">
        <i className="grip" />
        <span>地址(D)</span>
        <div className="address-edit inset">
          <Icon name="folder" size={15} />
          <input id="explorer-path" readOnly value={folder?.path ?? 'C:\\'} aria-label="文件夹路径" />
        </div>
      </div>
      <div className="exp-main">
        <aside className="exp-side">
          <section className="exp-card">
            <header>文件和文件夹任务</header>
            <div className="exp-card-body">
              <div><Icon name="folder" size={14} />重命名这个文件</div>
              <div><Icon name="mail" size={14} />以电子邮件发送</div>
              <div><Icon name="trash" size={14} />删除这个文件</div>
            </div>
          </section>
          <section className="exp-card" id="explorer-details">
            <header>详细信息</header>
            <div className="exp-card-body exp-meta">
              {selected ? (
                <>
                  <strong className={selected.eerie ? 'exp-eerie' : ''}>{selected.name}</strong>
                  <span>{selected.typeLabel}</span>
                  {selected.captureDate && (
                    <div className={selected.eerie ? 'exp-capture exp-eerie' : 'exp-capture'}>
                      拍摄日期：{selected.captureDate}
                    </div>
                  )}
                  <div>修改日期：{selected.modified}</div>
                  {selected.sizeKb > 0 && <div>大小：{formatFileSize(selected.sizeKb)}</div>}
                  {selected.note && <p className={selected.eerie ? 'exp-note exp-eerie' : 'exp-note'}>{selected.note}</p>}
                </>
              ) : (
                <span>{folder?.name ?? '文件夹'}</span>
              )}
              {folder?.subtitle && <div className="exp-folder-sub">{folder.subtitle}</div>}
            </div>
          </section>
        </aside>
        <div className="exp-pane inset" id="explorer-items">
          {viewMode === 'thumbnails' ? (
            <div className="exp-thumbs">
              {files.map(file => {
                const active = selected?.id === file.id
                return (
                  <button
                    key={file.id}
                    id={'file-' + file.id}
                    className={['exp-tile', active ? 'selected' : '', file.eerie ? 'eerie' : ''].filter(Boolean).join(' ')}
                    onClick={() => selectFile(file)}
                    onDoubleClick={() => openFile(file)}
                  >
                    <div className="exp-thumb-box">
                      {file.missingThumb ? (
                        <div className="exp-thumb-missing" aria-label="缺少缩略图">
                          <span>×</span>
                          <small>无缩略图</small>
                        </div>
                      ) : file.viewerDoc?.kind === 'ticket-k314' ? (
                        <div className="exp-thumb-ticket">
                          <b>K314</b>
                          <span>东河 → 省城</span>
                          <small>1999.03.14</small>
                        </div>
                      ) : file.photoSrc ? (
                        <img src={file.photoSrc} alt={file.name} draggable="false" />
                      ) : (
                        <Icon name={fileIconKey(file.icon)} size={40} />
                      )}
                    </div>
                    <span className="exp-tile-name">{file.name}</span>
                  </button>
                )
              })}
            </div>
          ) : (
            <table className="exp-table">
              <thead>
                <tr>
                  <th style={{ width: '42%' }}>名称</th>
                  <th style={{ width: '14%' }}>大小</th>
                  <th style={{ width: '20%' }}>类型</th>
                  <th style={{ width: '24%' }}>修改日期</th>
                </tr>
              </thead>
              <tbody>
                {files.map(file => {
                  const active = selected?.id === file.id
                  return (
                    <tr
                      key={file.id}
                      id={'file-' + file.id}
                      className={[active ? 'selected' : '', file.eerie ? 'eerie' : ''].filter(Boolean).join(' ')}
                      onClick={() => selectFile(file)}
                      onDoubleClick={() => openFile(file)}
                    >
                      <td><Icon name={fileIconKey(file.icon)} size={15} /><span>{file.name}</span></td>
                      <td>{formatFileSize(file.sizeKb)}</td>
                      <td>{file.typeLabel}</td>
                      <td>{file.modified}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
      <div className="exp-status">
        <span>{files.length} 个对象</span>
        <span>{selected && selected.sizeKb > 0 ? formatFileSize(selected.sizeKb) : ''}</span>
        <span>我的电脑</span>
      </div>
    </XPWindow>
  )
}
