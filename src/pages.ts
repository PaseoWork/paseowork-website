export const pages = ['', 'code', 'mobile', 'docs'] as const
export type Page = (typeof pages)[number]
export type Context = { zh: boolean; page: Page }
export const base = 'https://paseo.kevinzonda.com'
export const org = 'https://github.com/PaseoWork'
export const upstream = 'https://github.com/getpaseo/paseo'
export const codeRepo = 'https://github.com/KevinZonda/paseo-code'
export const mobileRepo = org + '/PaseoNative-Android'
export const mobileRelease = mobileRepo + '/releases/latest'
export const demo = 'npx paseo-code --demo'
export const url = (zh: boolean, page: Page = '') => (zh ? '/zh/' : '/') + (page ? page + '/' : '')
export function context(path: string): Context {
  const parts = path.split('/').filter(Boolean)
  const zh = parts[0] === 'zh'
  const slug = parts[zh ? 1 : 0] as Page
  return { zh, page: pages.includes(slug) ? slug : '' }
}
export function metadata({ zh, page }: Context) {
  const title = {
    '': zh ? 'PaseoWork · 为 Paseo 社区开发工具' : 'PaseoWork · Tools for the Paseo community',
    code: zh ? 'Paseo Code · 终端客户端' : 'Paseo Code · Terminal client',
    mobile: zh ? 'Paseo Mobile · Android 原生客户端' : 'Paseo Mobile · Native Android Client',
    docs: zh ? '快速入门 · PaseoWork' : 'Getting started · PaseoWork',
  }[page]
  const description = {
    '': zh
      ? '我们是 PaseoWork，围绕 Paseo 开发终端和 Android 工具的独立团队。'
      : 'PaseoWork is an independent team building terminal and Android tools for the Paseo community.',
    code: zh
      ? '在终端里切换 Paseo 会话、审阅代码、处理审批。每个会话都会保留自己的草稿。'
      : 'Review code and handle approvals in your terminal. Each Paseo session keeps its own draft as you switch between projects.',
    mobile: zh
      ? '在 Android 手机上打开电脑里的编程会话。用平板时，可以一边看对话，一边审阅代码改动。'
      : 'Pick up a coding session on your Android phone. On a tablet, read the conversation and review the code changes side by side.',
    docs: zh
      ? '离线试用 Paseo Code，或在电脑上启动 Paseo，连接终端和 Android 客户端。'
      : 'Try the offline demo, start Paseo on your computer, connect Paseo Code and pair your Android device.',
  }[page]
  return { title, description }
}
