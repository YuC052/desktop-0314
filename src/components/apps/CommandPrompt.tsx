import { useLayoutEffect, useRef } from 'react'
import { useStage } from '../context'
import { XPWindow } from '../xp/Window'

export function CommandPrompt() {
  const { s } = useStage()
  const screen = useRef<HTMLPreElement>(null)

  useLayoutEffect(() => {
    if (screen.current) screen.current.scrollTop = screen.current.scrollHeight
  }, [s.cmd.text, s.windows.cmd.open, s.windows.cmd.mini])

  return (
    <XPWindow id="cmd" title="C:\WINDOWS\system32\cmd.exe">
      <pre id="cmd-output" ref={screen} className="cmd-screen inset">
        {s.cmd.text}
        <span className="cmd-cursor" aria-hidden="true">_</span>
      </pre>
    </XPWindow>
  )
}
