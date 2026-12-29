import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'
import { context, metadata } from './pages'
import './style.css'
import './design/devices.css'
import './design/glass.css'

const root = document.getElementById('root')!
const ctx = context(location.pathname)
const app = <App {...ctx} />
if (root.hasChildNodes()) hydrateRoot(root, app)
else {
  document.documentElement.lang = ctx.zh ? 'zh-CN' : 'en'
  document.title = metadata(ctx).title
  createRoot(root).render(app)
}
