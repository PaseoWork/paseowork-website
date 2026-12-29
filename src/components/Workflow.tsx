import { useState } from 'react'
import { Terminal, Smartphone, Tablet, ChevronDown } from 'lucide-react'
import { DeviceShowcase } from './DeviceShowcase'

export function Workflow({ zh }: { zh: boolean }) {
  const [stage, choose] = useState(0)
  const steps = zh
    ? [
        [
          '从终端发起任务',
          '让智能体给 Fieldnotes 加上离线搜索，再运行测试。项目文件和构建工具都留在电脑上。',
        ],
        [
          '在手机上确认操作',
          '打开同一个会话。如果智能体请求运行测试，核对命令和工作目录后就能选择允许或拒绝。',
        ],
        [
          '在平板上审阅',
          '对照测试结果和代码，检查本地搜到笔记后，应用是否还会发起网络请求。点一下代码行就能写评论。',
        ],
      ]
    : [
        [
          'Start in the terminal',
          'In the terminal, ask the agent to add offline search and run the tests. Your repository and build tools stay on your computer.',
        ],
        [
          'Check from your phone',
          'Open the same session on your phone. If the agent asks to run the tests, check the command and working directory before you approve or deny the request.',
        ],
        [
          'Review on a tablet',
          'Compare the test results with the patch. Check that a local match skips the network request. Tap a line of code to comment on it.',
        ],
      ]
  const icons = [Terminal, Smartphone, Tablet]
  return (
    <section className="wrap feature workflow">
      <div>
        <h2>{zh ? '跨设备使用同一个会话' : 'One session across devices'}</h2>
        <p>
          {zh
            ? '以笔记应用 Fieldnotes 为例。你可以用 Paseo Code 发起任务，再用 Paseo Mobile 跟进。'
            : 'In this example, you use Paseo Code and Paseo Mobile to add offline search to a notes app called Fieldnotes.'}
        </p>
        {steps.map(([name, detail], i) => {
          const Icon = icons[i]
          return (
            <div className="step" key={i}>
              <button
                aria-expanded={stage === i}
                aria-disabled={stage === i}
                aria-controls={'step-' + i}
                onClick={() => choose(i)}
              >
                <Icon size={20} />
                {name}
                <ChevronDown size={18} />
              </button>
              <p id={'step-' + i} hidden={i !== stage}>
                {detail}
              </p>
            </div>
          )
        })}
      </div>
      <DeviceShowcase zh={zh} index={stage} select={choose} />
    </section>
  )
}
