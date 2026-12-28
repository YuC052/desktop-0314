import { useLayoutEffect, useRef } from 'react'
import { useStage } from '../context'
import { XPWindow } from '../xp/Window'

export function Notepad() {
  const { s, store } = useStage()
  const { file, text, typing } = s.notepad
  const area = useRef<HTMLTextAreaElement>(null)
  const ghost = useRef<HTMLDivElement>(null)
  const lines = text.split('\n')
  const ln = lines.length
  const col = (lines[lines.length - 1]?.length ?? 0) + 1

  useLayoutEffect(() => {
    if (area.current) {
      area.current.scrollTop = area.current.scrollHeight
      if (ghost.current) ghost.current.scrollTop = area.current.scrollTop
    }
  }, [text, s.windows.notepad.open, s.windows.notepad.mini])

  return (
    <XPWindow id="notepad" title={`${file} - 记事本`}>
      <div className="notepad-menu tool-row">
        {['文件(F)', '编辑(E)', '格式(O)', '查看(V)', '帮助(H)'].map(item => (
          <button
            key={item}
            onClick={() => {
              if (item === '文件(F)') store.close('notepad')
              if (item === '帮助(H)') store.error('关于记事本', 'Microsoft Windows XP 记事本\n版本 5.1 (Build 2600.xpsp_sp2)')
            }}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="notepad-body inset">
        <textarea
          id="notepad-text"
          ref={area}
          spellCheck={false}
          aria-label="记事本正文"
          value={text}
          onChange={e => store.patch({ notepad: { ...s.notepad, text: e.target.value } })}
        />
        {typing && (
          <div ref={ghost} className="notepad-ghost" aria-hidden="true">
            <span style={{ visibility: 'hidden' }}>{text}</span>
            <i className="cursor" />
          </div>
        )}
      </div>
      <div className="notepad-status">
        <span>{typing ? '正在写入...' : '就绪'}</span>
        <span>第 {ln} 行，第 {col} 列</span>
        <span>ANSI</span>
      </div>
    </XPWindow>
  )
}
