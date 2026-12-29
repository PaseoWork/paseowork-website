import { GitBranch, Terminal, Smartphone, Tablet, Check, Folder, SquareTerminal } from 'lucide-react'
import { Segments } from './Controls'

export function Screen({ zh, shot }: { zh: boolean; shot: string }) {
  const tablet = shot === 'tablet'
  return (
    <div className={tablet ? 'hardware tablet' : 'hardware phone'}>
      <img
        src={'/mobile/' + (zh ? 'zh' : 'en') + '-' + shot + '.png'}
        alt=""
        width={tablet ? 2560 : 864}
        height={tablet ? 1600 : 1836}
      />
    </div>
  )
}

// The terminal is a typeset, localized example of the same task as the app screenshots.
export function Transcript({ zh }: { zh: boolean }) {
  return (
    <div className="transcript" aria-hidden="true">
      <div className="term-title">
        <SquareTerminal />
        paseo-code <span>/</span> Fieldnotes
      </div>
      <div className="term-body">
        <div className="question">
          <b>❯</b> {zh ? '给笔记加上离线搜索，再跑一遍测试。' : 'Add offline search and run the tests.'}
        </div>
        <div className="tool">
          <i>●</i> {zh ? '读取' : 'Read'} <strong>app/NoteSearch.kt</strong>
        </div>
        <div className="tool">
          <i>●</i> {zh ? '编辑' : 'Edit'} <strong>app/NoteSearch.kt</strong> <ins>+6</ins> <del>−1</del>
        </div>
        <div className="lines">
          <del>− return api.search(query)</del>
          <ins>+ val term = query.trim()</ins>
          <ins>+ val local = index.search(term)</ins>
          <ins>+ if (local.isNotEmpty()) return local</ins>
        </div>
        <div className="tool">
          <i>●</i> Bash <strong>./gradlew test</strong>
        </div>
        <div className="passed">
          <Check /> {zh ? '全部 24 项测试通过' : 'All 24 tests passed'}
        </div>
        <div className="prompt">
          <b>❯</b> <span />
        </div>
        <div className="term-footer">
          <Folder />
          Fieldnotes <GitBranch />
          main
        </div>
      </div>
    </div>
  )
}

export function DeviceShowcase({
  zh,
  index,
  select,
}: {
  zh: boolean
  index: number
  select: (value: number) => void
}) {
  const labels = zh ? ['终端', '手机', '平板'] : ['Terminal', 'Phone', 'Tablet']
  const icons = [Terminal, Smartphone, Tablet]
  const descriptions = zh
    ? [
        '模拟终端显示了 Fieldnotes 的代码改动和离线搜索测试结果。',
        '手机上的两个画面分别显示离线搜索的代码改动和测试结果。',
        '平板上并排显示了离线搜索的对话和代码改动。',
      ]
    : [
        'Fieldnotes example. A simulated terminal shows the offline search patch and its tests.',
        'Two phone screens show the offline search patch and test results.',
        'The tablet shows the offline search conversation alongside the patch.',
      ]
  return (
    <div className="showcase">
      <div className="stage" role="img" aria-label={descriptions[index]} aria-live="polite">
        <div className={'composition view-' + index} key={index}>
          {index === 0 ? (
            <Transcript zh={zh} />
          ) : index === 1 ? (
            <>
              <Screen zh={zh} shot="git" />
              <Screen zh={zh} shot="chat" />
            </>
          ) : (
            <Screen zh={zh} shot="tablet" />
          )}
        </div>
      </div>
      <Segments
        draggable
        label={zh ? '预览设备' : 'Preview device'}
        items={icons.map((Icon, i) => (
          <span className="device-label" key={i}>
            <Icon size={17} />
            {labels[i]}
          </span>
        ))}
        index={index}
        select={select}
      />
    </div>
  )
}
