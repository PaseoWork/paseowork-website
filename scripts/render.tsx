import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { renderToString } from 'react-dom/server'
import { App } from '../src/App'
import { base, pages, metadata, url } from '../src/pages'

const html = await readFile('dist/index.html', 'utf8')
for (const page of pages) {
  for (const zh of [false, true]) {
    const path = url(zh, page)
    const { title, description } = metadata({ zh, page })
    const body = renderToString(<App page={page} zh={zh} />)
    const head = [
      <title key="title">{title}</title>,
      <meta key="description" name="description" content={description} />,
      <link key="canonical" rel="canonical" href={base + path} />,
      <link key="en" rel="alternate" hrefLang="en" href={base + url(false, page)} />,
      <link key="zh" rel="alternate" hrefLang="zh-CN" href={base + url(true, page)} />,
      ...Object.entries({
        title,
        description,
        type: 'website',
        url: base + path,
        image: base + (zh ? '/share-zh.jpg' : '/share-en.jpg'),
      }).map(([key, value]) => <meta key={'og:' + key} property={'og:' + key} content={value} />),
    ]
    const output = html
      .replace('lang="en"', zh ? 'lang="zh-CN"' : 'lang="en"')
      .replace('<title>PaseoWork</title>', () => renderToString(head))
      .replace('<div id="root"></div>', () => '<div id="root">' + body + '</div>')
    if (!output.includes('<main')) throw new Error('Missing content in ' + path)
    await mkdir('dist' + path, { recursive: true })
    await writeFile('dist' + path + 'index.html', output)
  }
}
await writeFile(
  'dist/sitemap.xml',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    pages
      .flatMap((page) => [false, true].map((zh) => '<url><loc>' + base + url(zh, page) + '</loc></url>'))
      .join('') +
    '</urlset>',
)

const packages = [
  'react',
  'react-dom',
  'scheduler',
  'motion',
  'motion-dom',
  'motion-utils',
  'framer-motion',
  'lucide-react',
  'liquid-glass-react',
  '@fontsource-variable/inter',
  '@fontsource/ibm-plex-mono',
]
const notices = await Promise.all(
  packages.map(async (name) => {
    const license = await readFile(
      'node_modules/' + name + '/LICENSE' + (name.includes('motion') ? '.md' : ''),
      'utf8',
    )
    return name + '\n\n' + license
  }),
)
await writeFile('dist/notices.txt', notices.join('\n\n'))
