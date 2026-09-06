import { defineUserConfig } from 'vitepress-export-pdf'
import { existsSync } from 'node:fs'
import { execSync } from 'node:child_process'
import vitepressConfig from '../.vitepress/config'

interface SidebarItem {
  text?: string
  link?: string
  items?: SidebarItem[]
}

function collectLinks(items: SidebarItem[] | undefined, out: string[] = []): string[] {
  if (!items) return out
  for (const item of items) {
    if (item.link) out.push(item.link)
    collectLinks(item.items, out)
  }
  return out
}

function toRoute(link: string): string {
  const path = link.split('#')[0]
  return path.endsWith('.html') ? path : `${path}.html`
}

function findBrowser(): string {
  // 1. 从注册表查找已安装的浏览器
  const regKeys = [
    { key: 'HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths', exe: 'chrome.exe' },
    { key: 'HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths', exe: 'msedge.exe' },
    { key: 'HKCU\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths', exe: 'chrome.exe' },
    { key: 'HKCU\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths', exe: 'msedge.exe' },
  ]
  for (const { key, exe } of regKeys) {
    try {
      const result = execSync(
        `pwsh -NoProfile -Command "(Get-ItemProperty '${key}\\${exe}' -ErrorAction SilentlyContinue).'(default)'"`,
        { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'] }
      ).trim()
      if (result && existsSync(result)) return result
    } catch {}
  }
  // 2. 回退到已知路径
  const knownPaths = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ]
  for (const p of knownPaths) {
    if (existsSync(p)) return p
  }
  throw new Error('No Chrome or Edge found. Install one and try again.')
}

const sidebar = (vitepressConfig as { themeConfig?: { sidebar?: SidebarItem[] } }).themeConfig?.sidebar
// 页面顺序与网站侧边栏一致；sidebar 里没有的页面（如 changelog）排在最后
const routeOrder = ['/index.html', ...(sidebar ? collectLinks(sidebar).map(toRoute) : [])]

export default defineUserConfig({
  puppeteerLaunchOptions: {
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  },
  pdfOptions: {
    format: 'A4',
    printBackground: true,
    margin: { top: '12mm', bottom: '12mm', left: '12mm', right: '12mm' },
  },
  sorter: (pageA, pageB) => {
    const aIndex = routeOrder.indexOf(pageA.path)
    const bIndex = routeOrder.indexOf(pageB.path)
    return (aIndex === -1 ? routeOrder.length : aIndex) - (bIndex === -1 ? routeOrder.length : bIndex)
  },
})
