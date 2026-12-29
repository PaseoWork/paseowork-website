import { useState } from 'react'
import { RotateCcw, ChevronRight } from 'lucide-react'

export function TerminalDemo({ zh }: { zh: boolean }) {
  const [session, select] = useState(0)
  const [choice, choose] = useState<'allow' | 'deny' | null>(null)
  const [expanded, expand] = useState(true)
  const [drafts, edit] = useState(['', ''])
  const names = zh ? ['修复重试间隔', '检查日志'] : ['Fix retry timing', 'Audit logs']
  return (
    <section id="demo" className="demo">
      <div className="demo-intro">
        <h2>{zh ? '在两个会话之间切换' : 'Switch between two sessions'}</h2>
        <p>
          {zh
            ? '在「修复重试间隔」里写几句话，切到「检查日志」，选择是否允许读取文件。再切回来，刚才写的内容还在输入框里。'
            : 'Type a message in Fix retry timing. Switch to Audit logs and allow or deny the file request. When you switch back, your draft will still be in the input box.'}
        </p>
        <p>
          {zh
            ? '这是浏览器里的模拟演示，不会发送消息或执行命令。'
            : 'This simulation runs in your browser. It never sends messages or runs commands.'}
        </p>
      </div>
      <div className="sim">
        <div
          className="sessions"
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
              e.preventDefault()
              const next = 1 - session
              select(next)
              e.currentTarget.querySelectorAll('button')[next].focus()
            }
          }}
        >
          {names.map((name, i) => (
            <button key={i} aria-pressed={session === i} onClick={() => select(i)}>
              {i === 1 && !choice ? '◆ ' : '› '}
              {name}
            </button>
          ))}
          <button
            aria-label={zh ? '重置' : 'Reset'}
            onClick={() => {
              select(0)
              choose(null)
              expand(true)
              edit(['', ''])
            }}
          >
            <RotateCcw size={17} />
          </button>
        </div>
        <div className="output" aria-live="polite">
          {session === 0 ? (
            <>
              <div>
                {zh
                  ? '服务器返回的重试间隔以秒为单位，计时器用的是毫秒。'
                  : 'The server gives the retry delay in seconds. The timer expects milliseconds.'}
              </div>
              <button className="diff-toggle" aria-expanded={expanded} onClick={() => expand(!expanded)}>
                <ChevronRight size={17} />
                src/retry.ts <ins>+1</ins>
                <del>−1</del>
              </button>
              <pre hidden={!expanded}>
                <span>- const delay = Number(retryAfter)</span>
                {'\n'}+ const delay = Number(retryAfter) * 1000
              </pre>
              <div>✓ {zh ? '6 项测试通过' : '6 tests passed'}</div>
            </>
          ) : (
            <>
              <div>{zh ? '允许读取这个文件吗？' : 'Allow the agent to read this file?'}</div>
              <pre>src/request-log.ts</pre>
              {choice ? (
                <div>
                  {choice === 'allow' ? (zh ? '已允许一次' : 'Allowed once') : zh ? '已拒绝' : 'Denied'}
                </div>
              ) : (
                <div className="decisions">
                  <button onClick={() => choose('allow')}>{zh ? '允许一次' : 'Allow once'}</button>
                  <button onClick={() => choose('deny')}>{zh ? '拒绝' : 'Deny'}</button>
                </div>
              )}
            </>
          )}
        </div>
        <input
          aria-label={zh ? '会话草稿' : 'Session draft'}
          value={drafts[session]}
          onChange={(e) => edit(drafts.map((v, i) => (i === session ? e.target.value : v)))}
          placeholder={zh ? '输入草稿…' : 'Type a draft…'}
        />
      </div>
    </section>
  )
}
