import { writeFileSync } from 'node:fs'
import vitepressConfig from '../.vitepress/config.ts'

const sidebar = (vitepressConfig as { themeConfig?: { sidebar?: unknown } }).themeConfig?.sidebar ?? []
writeFileSync('dist/pdfs/sidebar.json', JSON.stringify(sidebar, null, 2), 'utf8')
