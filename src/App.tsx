import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Globe,
  Terminal,
  X,
  ZoomIn,
} from 'lucide-react'
import {
  codeRepo,
  demo,
  metadata,
  mobileRelease,
  mobileRepo,
  org,
  upstream,
  url,
  type Context,
} from './pages'
import { ThemeSwitch, Segments } from './components/Controls'
import { Workflow } from './components/Workflow'
import { Ridge } from './components/Ridge'
import { TerminalDemo } from './TerminalDemo'

function Brand({ zh }: { zh: boolean }) {
  return (
    <a className="brand" aria-label={zh ? 'PaseoWork 首页' : 'PaseoWork home'} href={url(zh)}>
      <img alt="" src="/mark.svg" width="33" height="32" />
    </a>
  )
}

function Github() {
  return (
    <svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 .7A11.6 11.6 0 0 0 8.34 23.3c.58.1.8-.24.8-.55v-2.14c-3.3.72-4-1.4-4-1.4-.54-1.37-1.32-1.73-1.32-1.73-1.07-.74.08-.72.08-.72 1.2.08 1.82 1.22 1.82 1.22 1.06 1.81 2.78 1.28 3.46.98a2.5 2.5 0 0 1 .75-1.58c-2.63-.3-5.4-1.31-5.4-5.88 0-1.3.46-2.36 1.22-3.2-.12-.3-.52-1.51.12-3.15 0 0 1-.32 3.26 1.22a11.3 11.3 0 0 1 5.94 0c2.27-1.54 3.26-1.22 3.26-1.22.65 1.64.25 2.85.13 3.15.76.84 1.22 1.9 1.22 3.2 0 4.58-2.78 5.57-5.42 5.87.43.37.81 1.09.81 2.2v3.18c0 .31.21.66.81.55A11.6 11.6 0 0 0 12 .7Z" />
    </svg>
  )
}

function Header({ zh, page }: Context) {
  return (
    <header>
      <div className="wrap topbar">
        <Brand zh={zh} />
        <nav aria-label={zh ? '主导航' : 'Main'}>
          <a
            href={url(zh) + '#projects'}
            aria-current={page === 'mobile' || page === 'code' ? 'location' : undefined}
          >
            {zh ? '项目' : 'Projects'}
          </a>
          <a href={url(zh) + '#about'}>{zh ? '关于' : 'About'}</a>
          <a href={url(zh, 'docs')} aria-current={page === 'docs' ? 'page' : undefined}>
            {zh ? '文档' : 'Docs'}
          </a>
          <a href={org}>
            GitHub <ArrowUpRight size={15} />
          </a>
        </nav>
      </div>
    </header>
  )
}

function Command({ text, zh }: { text: string; zh: boolean }) {
  const [state, set] = useState<'idle' | 'copied' | 'manual'>('idle')
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    if (state === 'idle') return
    const timeout = setTimeout(() => set('idle'), 2400)
    return () => clearTimeout(timeout)
  }, [state])
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      set('copied')
    } catch {
      if (ref.current) window.getSelection()?.selectAllChildren(ref.current)
      set('manual')
    }
  }
  return (
    <div className="command">
      <code ref={ref}>{text}</code>
      <button onClick={copy} aria-label={zh ? '复制命令' : 'Copy command'}>
        {state === 'copied' ? <Check /> : <Copy />}
      </button>
      <span role="status">
        {state === 'manual'
          ? zh
            ? '请手动复制'
            : 'Copy manually'
          : state === 'copied'
            ? zh
              ? '已复制'
              : 'Copied'
            : ''}
      </span>
    </div>
  )
}

function ProductIcon({ mobile }: { mobile: boolean }) {
  return mobile ? (
    <img className="app-icon" alt="" src="/mobile/logo.svg" />
  ) : (
    <span className="app-icon terminal-icon">
      <Terminal strokeWidth={2.7} />
    </span>
  )
}

function Home({ zh }: { zh: boolean }) {
  const language = zh ? 'zh' : 'en'
  return (
    <>
      <section className="hero" aria-labelledby="identity">
        <div className="wrap horizon">
          <h1 id="identity">PaseoWork</h1>
          <h2 className="byline" lang="en">
            by <span>KevinZonda</span>
          </h2>
          <p>{zh ? '随时随地，探索未知。' : 'Explore, wherever you are.'}</p>
        </div>
        <Ridge />
      </section>
      <section className="wrap projects" id="projects" aria-label={zh ? '项目' : 'Projects'}>
        <article className="project">
          <div>
            <h2>Paseo Code</h2>
            <p>
              {zh
                ? '用你熟悉的方式管理多个 session。在终端里审阅代码、查看测试结果、审批命令。'
                : 'Each terminal session keeps its own draft. Switch away mid-sentence to review a patch in another project, then come back to the same cursor position.'}
            </p>
            <a className="link" href={url(zh, 'code')}>
              {zh ? '查看 Code 项目' : 'About Paseo Code'} <ArrowRight size={18} />
            </a>
          </div>
          <img
            src={'/code/workspace-' + language + '.png'}
            width="2152"
            height="988"
            loading="lazy"
            alt={zh ? '在终端中并排查看项目列表和代码改动' : 'Project list and patch in Paseo Code'}
          />
        </article>
        <article className="project">
          <div>
            <h2>Paseo Mobile</h2>
            <p>
              {zh
                ? '离开电脑后，可以在手机随时确认智能体要执行的命令。随时随地应对代码改动。'
                : 'Check a command on your Android phone before the agent runs it. On a tablet, read the patch alongside the conversation and comment on individual lines.'}
            </p>
            <a className="link" href={url(zh, 'mobile')}>
              {zh ? '查看 Mobile 项目' : 'About Paseo Mobile'} <ArrowRight size={18} />
            </a>
          </div>
          <img
            src={'/mobile/' + language + '-tablet.png'}
            width="2560"
            height="1600"
            loading="lazy"
            alt={
              zh
                ? '在 Android 平板上查看对话和代码差异'
                : 'Conversation and code diff in Paseo Mobile on a tablet'
            }
          />
        </article>
      </section>
      <section className="wrap about" id="about">
        <h2>{zh ? '关于 PaseoWork' : 'About PaseoWork'}</h2>
        <div>
          <p>
            {zh
              ? '如果你出门后，编程智能体需要你批准一条命令，任务就得等到你回到电脑前才能继续吗？'
              : 'If your coding agent needs permission to run a command after you’ve stepped out, should the whole task have to wait until you get back?'}
          </p>
          <p>
            {zh ? (
              <>
                我们围绕 <a href={upstream}>Paseo</a>{' '}
                开发客户端。代码、工具和智能体都留在自己的电脑上，我们只把需要你判断的部分带到手边。
              </>
            ) : (
              <>
                We build clients for <a href={upstream}>Paseo</a>. Your code, tools and agents stay on
                your computer. You can make the calls that need your attention wherever you are.
              </>
            )}
          </p>
          <a className="link" href={org}>
            <Github /> {zh ? '在 GitHub 上关注我们' : 'Follow us on GitHub'} <ArrowUpRight size={16} />
          </a>
        </div>
      </section>
    </>
  )
}

const mobileShots = [
  [
    'tablet',
    'Tablet',
    '平板',
    'In landscape, your tablet can show the project list, conversation and code changes side by side.',
    '把平板横过来，项目列表、会话和代码改动可以并排显示。',
  ],
  [
    'chat',
    'Chat',
    '会话',
    'Expand a tool call to see the test results. You can queue your next message while the agent works.',
    '展开工具调用就能看到测试结果。智能体还在运行时，可以把下一条消息放进队列。',
  ],
  [
    'agents',
    'Agents',
    '智能体',
    'Select a subagent to see its progress and what it has done so far.',
    '点开任一子智能体，查看它的任务进度和执行记录。',
  ],
  [
    'git',
    'Git',
    'Git',
    'Tap a line to comment on it. You can send comments from several files to the agent at once.',
    '点一行代码就能写评论。看完几个文件后，可以把评论一起发给智能体。',
  ],
  [
    'files',
    'Files',
    '文件',
    'Browse and edit files on your computer from your phone.',
    '用手机浏览和编辑电脑上的文件。',
  ],
  [
    'term',
    'Terminal',
    '终端',
    'Run tests in your project directory on the host computer.',
    '从手机打开主机终端，在项目目录里运行测试。',
  ],
  [
    'sidebar',
    'Projects',
    '项目',
    'Filter sessions by host or project, or show only those waiting for approval.',
    '按主机或项目筛选会话，也可以只看等你审批的会话。',
  ],
]
const codeShots = [
  [
    'workspace',
    'Workspace',
    '工作区',
    'Review code changes and test results in the same session.',
    '在当前会话里查看代码改动和测试结果。',
  ],
  [
    'sessions',
    'Sessions',
    '会话',
    'Press F3 and type a keyword to search sessions across projects.',
    '按 F3，输入关键词搜索各个项目里的会话。',
  ],
  [
    'approval',
    'Approvals',
    '审批',
    'Press Ctrl+P to open a session where a tool request needs your approval.',
    '按 Ctrl+P 跳到等你审批的会话，查看智能体的请求。',
  ],
]

function Gallery({ zh, mobile }: { zh: boolean; mobile: boolean }) {
  const shots = mobile ? mobileShots : codeShots
  const [index, select] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const current = shots[index]
  const lang = zh ? 'zh' : 'en'
  const src = mobile
    ? '/mobile/' + lang + '-' + current[0] + '.png'
    : '/code/' + current[0] + '-' + lang + '.png'
  const caption = current[zh ? 4 : 3]
  return (
    <section className="gallery">
      <div className="options">
        <Segments
          label={zh ? '选择截图' : 'Select screenshot'}
          items={shots.map((s) => s[zh ? 2 : 1])}
          index={index}
          select={select}
        />
      </div>
      <button
        className={'shot ' + (mobile ? 'android' : '')}
        aria-label={zh ? '放大截图' : 'Enlarge screenshot'}
        onClick={() => dialog.current?.showModal()}
      >
        <img key={src} src={src} alt={caption} loading="lazy" />
        <ZoomIn />
      </button>
      <p aria-live="polite">{caption}</p>
      <dialog
        ref={dialog}
        aria-label={caption}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        <button aria-label={zh ? '关闭' : 'Close'} onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <img src={src} alt={caption} />
      </dialog>
    </section>
  )
}

function Product({ page, zh }: Context) {
  const mobile = page === 'mobile'
  return (
    <article className="wrap product">
      <div className="intro">
        <ProductIcon mobile={mobile} />
        <h1>{mobile ? 'Paseo Mobile' : 'Paseo Code'}</h1>
        {mobile && (
          <div className="product-subtitle">{zh ? 'Android 原生客户端' : 'Native Android Client'}</div>
        )}
        <p>{metadata({ page, zh }).description}</p>
        <div className="buttons">
          <a className="btn primary" href={mobile ? mobileRelease : '#demo'}>
            {mobile ? <Download /> : <Terminal />}
            {mobile ? (zh ? '下载 APK' : 'Download APK') : zh ? '网页演示' : 'Try in browser'}
          </a>
          <a className="btn" href={mobile ? mobileRepo : codeRepo}>
            <Github />
            GitHub <ArrowUpRight />
          </a>
          <a className="link" href={url(zh, 'docs') + (mobile ? '#android' : '#terminal')}>
            {mobile ? (zh ? '配对指南' : 'Pairing guide') : zh ? '安装' : 'Install'}{' '}
            <ArrowRight size={17} />
          </a>
        </div>
        {mobile && (
          <small>
            {zh
              ? '需要 Android 14 或更高版本。APK 和校验文件都在 GitHub 发布页。'
              : 'Requires Android 14 or later. The APK and checksum are on GitHub Releases.'}
          </small>
        )}
      </div>
      <Gallery zh={zh} mobile={mobile} />
      {mobile ? (
        <>
          <Workflow zh={zh} />
          <section className="reading">
            <h2>{zh ? '在手机上审批命令' : 'Review a command on your phone'}</h2>
            <p>
              {zh
                ? '从侧栏找到待审批的会话，核对智能体要执行的命令、工作目录和文件改动，再决定是否批准。'
                : 'Filter the sidebar to show sessions awaiting approval. Open a session and check the command, working directory and file changes before you approve or deny the request.'}
            </p>
            <h2>{zh ? '离线时查看消息和写草稿' : 'Read and draft messages offline'}</h2>
            <p>
              {zh
                ? '断网后，你仍然可以搜索已缓存的消息，继续写回复。草稿保存在设备上，重连后要由你确认并发送。'
                : 'You can search cached messages and write replies offline. Your drafts stay on the device until you reconnect and choose to send them.'}
            </p>
            <a className="link" href={url(zh, 'docs') + '#android'}>
              {zh ? '连接主机' : 'Connect to your host'} <ArrowRight size={18} />
            </a>
          </section>
        </>
      ) : (
        <>
          <TerminalDemo zh={zh} />
          <section className="reading">
            <h2>{zh ? '在终端里运行离线演示' : 'Run the offline demo in your terminal'}</h2>
            <p>
              {zh
                ? '演示需要 Node.js 22.19 或更高版本。在终端运行下面的命令即可启动。'
                : 'Run this command in a terminal with Node.js 22.19 or later installed.'}
            </p>
            <Command text={demo} zh={zh} />
            <p>
              {zh ? (
                <>
                  演示默认使用简体中文。如果界面是英文，输入 <code>/language zh</code> 切回中文。
                </>
              ) : (
                <>
                  The demo opens in Simplified Chinese by default. Type <code>/language en</code> to
                  switch to English.
                </>
              )}
            </p>
            <a className="link" href={url(zh, 'docs')}>
              {zh ? '连接自己的 Paseo 主机' : 'Connect to your own Paseo host'} <ArrowRight size={18} />
            </a>
          </section>
        </>
      )}
    </article>
  )
}

function Docs({ zh }: { zh: boolean }) {
  return (
    <article className="wrap docs">
      <aside>
        {[
          ['quick', 'Offline demo', '离线演示'],
          ['host', 'Set up a host', '启动主机'],
          ['terminal', 'Paseo Code', 'Paseo Code'],
          ['android', 'Paseo Mobile', 'Paseo Mobile'],
        ].map(([id, en, cn]) => (
          <a key={id} href={'#' + id}>
            {zh ? cn : en}
          </a>
        ))}
      </aside>
      <div className="reading">
        <h1>{zh ? '快速入门' : 'Getting started'}</h1>
        <h2 id="quick">{zh ? '离线试用 Paseo Code' : 'Try Paseo Code offline'}</h2>
        <p>
          {zh
            ? '离线演示需要 Node.js 22.19 或更高版本和 npm。在终端运行下面的命令就能打开示例会话，无需启动 Paseo 主机或提供 API 密钥。'
            : 'You’ll need Node.js 22.19 or later and npm. Run the command below in a terminal to open sample sessions. You can try them without a Paseo host or an API key.'}
        </p>
        <Command zh={zh} text={demo} />
        <p>
          {zh ? (
            '写一条消息，先别发送。按 Tab 切到下一个会话，再按 Shift+Tab 返回，就能从刚才的光标位置接着写。'
          ) : (
            <>
              Type <code>/language en</code> to switch to English. Start a message, then press Tab to
              switch sessions before sending it. Press Shift+Tab to return to your draft with the cursor
              where you left it.
            </>
          )}
        </p>
        <h2 id="host">{zh ? '启动 Paseo 主机' : 'Set up a Paseo host'}</h2>
        <p>
          {zh
            ? '主机就是存放代码、运行智能体的那台电脑。如果这台电脑上已经启动了 Paseo，可以跳过这一步。'
            : 'The host is the computer where you keep your code and run your coding agent. If Paseo is already running there, skip this step.'}
        </p>
        <p>
          {zh
            ? '首次使用时，先在主机上安装编程智能体并登录。然后打开终端，运行下面的命令安装并启动 Paseo。'
            : 'For a new setup, install your coding agent on the host and sign in. Then run these commands in a terminal to install and start Paseo.'}
        </p>
        <Command zh={zh} text={'npm install -g @getpaseo/cli\npaseo'} />
        <a className="link" href={upstream}>
          {zh ? 'Paseo 的 GitHub 仓库' : 'Paseo on GitHub'} <ArrowUpRight size={17} />
        </a>
        <h2 id="terminal">{zh ? '连接 Paseo Code' : 'Connect Paseo Code'}</h2>
        <p>
          {zh
            ? '在这台电脑上另开一个终端，进入项目目录，依次运行下面的命令。'
            : 'Open another terminal on the host, switch to your project directory and run these commands in order.'}
        </p>
        <Command zh={zh} text={'npm install -g paseo-code\npcode --check\npcode .'} />
        <p>
          {zh ? (
            <>
              第一条命令会安装 Paseo Code。<code>pcode --check</code> 显示连接状态和会话总数，
              <code>pcode .</code> 打开当前目录。
            </>
          ) : (
            <>
              The first command installs Paseo Code. <code>pcode --check</code> shows the connection
              status and session count. <code>pcode .</code> opens the current directory.
            </>
          )}
        </p>
        <p>
          {zh
            ? '发出第一条消息时，Paseo 才会创建新会话。要继续之前的会话，按 F3 搜索。'
            : 'Paseo creates a session when you send your first message. To return to an existing session, press F3 and search for it.'}
        </p>
        <a className="link" href={codeRepo + (zh ? '/blob/main/README.zh-CN.md' : '#connect-to-paseo')}>
          {zh ? '远程连接和快捷键' : 'Remote hosts and shortcuts'} <ArrowUpRight size={17} />
        </a>
        <h2 id="android">{zh ? '配对 Paseo Mobile' : 'Pair Paseo Mobile'}</h2>
        <p>
          {zh ? (
            <>
              从 <a href={mobileRelease}>GitHub 发布页</a> 下载 .apk 文件，安装到运行 Android 14
              或更高版本的手机或平板上。
            </>
          ) : (
            <>
              Download the .apk file from <a href={mobileRelease}>GitHub Releases</a> and install it on a
              phone or tablet running Android 14 or later.
            </>
          )}
        </p>
        <p>
          {zh
            ? '在运行 Paseo 的电脑上执行下面的命令，生成配对二维码。'
            : 'Run this command on the host to generate a pairing QR code.'}
        </p>
        <Command zh={zh} text="paseo daemon pair --relay" />
        <p>
          {zh
            ? '在手机或平板上打开刚安装的应用，点「连接主机」，扫描电脑上的二维码。连接成功后，从侧栏打开已有会话。'
            : 'Open the app on your phone or tablet, tap Connect to host and scan the code on your computer. Once connected, open an existing session from the sidebar.'}
        </p>
        <p>
          {zh
            ? '配对链接和二维码可能含有一次性邀请码或密码，请勿分享。'
            : 'Keep the pairing link and QR code private. They may contain a one-time invitation or a password.'}
        </p>
      </div>
    </article>
  )
}

export function App(ctx: Context) {
  const { zh, page } = ctx
  return (
    <>
      <Header {...ctx} />
      <main>
        {page === '' ? <Home zh={zh} /> : page === 'docs' ? <Docs zh={zh} /> : <Product {...ctx} />}
      </main>
      <footer>
        <div className="wrap">
          <Brand zh={zh} />
          <p>
            {zh ? '独立社区项目，与 ' : 'Independent community projects. Unaffiliated with '}
            <a href={upstream}>Paseo</a>
            {zh ? ' 官方无隶属关系。' : '.'}
          </p>
          <div className="preferences">
            <a href={url(!zh, page)} lang={zh ? 'en' : 'zh-CN'} hrefLang={zh ? 'en' : 'zh-CN'}>
              <Globe size={16} />
              {zh ? 'English' : '简体中文'}
            </a>
            <ThemeSwitch zh={zh} />
          </div>
        </div>
      </footer>
    </>
  )
}
