// 用 pdf-lib 把 scripts/outline.json 写成 PDF 书签（层级树），并加盖页眉（章节名）+页脚（页码）
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import {
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFArray,
  PDFDict,
  PDFHexString,
  StandardFonts,
  rgb,
} from 'pdf-lib'
import fontkit from '@pdf-lib/fontkit'

let pdfPath = process.argv[2]
if (!pdfPath) {
  const dir = 'dist/pdfs'
  const files = readdirSync(dir).filter((f) => f.startsWith('vitepress-') && f.endsWith('.pdf'))
  if (!files.length) throw new Error('no vitepress-*.pdf found')
  pdfPath = dir + '/' + files.sort().at(-1)
}

const outline = JSON.parse(readFileSync('dist/pdfs/outline.json', 'utf8'))
const doc = await PDFDocument.load(readFileSync(pdfPath), { updateMetadata: false })
const context = doc.context

if (doc.catalog.has(PDFName.of('Outlines'))) {
  doc.catalog.delete(PDFName.of('Outlines'))
}

const pageRef = (index) => doc.getPage(Math.max(0, index | 0)).ref
const pageHeight = (index) => doc.getPage(Math.max(0, index | 0)).getHeight()

function buildAll(items, parentRef) {
  const nodes = items.map(([title, page, kids]) => ({
    ref: context.nextRef(),
    parentRef,
    title,
    page: page ?? 0,
    children: [],
  }))
  nodes.forEach((node, i) => {
    const kids = items[i][2] ?? []
    node.children = buildAll(kids, node.ref)
  })
  return nodes
}

function countChildren(nodes) {
  let n = 0
  for (const c of nodes) {
    n += 1 + countChildren(c.children)
  }
  return n
}

function writeItems(nodes) {
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i]
    const prev = nodes[i - 1]
    const next = nodes[i + 1]
    const dest = PDFArray.withContext(context)
    dest.push(pageRef(node.page))
    dest.push(PDFName.of('XYZ'))
    dest.push(PDFNumber.of(0))
    dest.push(PDFNumber.of(pageHeight(node.page)))
    dest.push(PDFNumber.of(0))
    const map = new Map([
      [PDFName.of('Title'), PDFHexString.fromText(node.title)],
      [PDFName.of('Dest'), dest],
      [PDFName.of('Parent'), node.parentRef],
    ])
    if (prev) map.set(PDFName.of('Prev'), prev.ref)
    if (next) map.set(PDFName.of('Next'), next.ref)
    if (node.children.length) {
      map.set(PDFName.of('First'), node.children[0].ref)
      map.set(PDFName.of('Last'), node.children[node.children.length - 1].ref)
      map.set(PDFName.of('Count'), PDFNumber.of(countChildren(node.children)))
    }
    context.assign(node.ref, PDFDict.fromMapWithContext(map, context))
    writeItems(node.children)
  }
}

const tree = buildAll(outline, undefined)
const rootRef = context.nextRef()
function setRootParent(nodes, root) {
  for (const n of nodes) {
    n.parentRef = root
    setRootParent(n.children, n.ref)
  }
}
setRootParent(tree, rootRef)
writeItems(tree)

const rootMap = new Map([
  [PDFName.of('Type'), PDFName.of('Outlines')],
  [PDFName.of('First'), tree[0].ref],
  [PDFName.of('Last'), tree[tree.length - 1].ref],
  [PDFName.of('Count'), PDFNumber.of(countChildren(tree))],
])
context.assign(rootRef, PDFDict.fromMapWithContext(rootMap, context))
doc.catalog.set(PDFName.of('Outlines'), rootRef)

// ---- 页眉/页脚 ----
const FONT_PATH = 'C:/Windows/Fonts/simhei.ttf'
let font = null
try {
  doc.registerFontkit(fontkit)
  font = await doc.embedFont(readFileSync(FONT_PATH), { subset: true })
} catch (err) {
  console.warn(`warning: embedded font failed (${err.message}); header/footer use Helvetica`)
  font = await doc.embedFont(StandardFonts.Helvetica)
}

const total = doc.getPageCount()
// 页眉：每页所属的一级章节名（以 outline.json 的一级节点 page 起点划分）
const groups = outline.map((o) => [o[1] ?? 0, o[0]])
const groupOf = Array(total).fill('')
for (let i = 0; i < total; i++) {
  for (const [start, g] of groups) if (start <= i) groupOf[i] = g
}

const gray = rgb(0.45, 0.45, 0.45)
for (let i = 0; i < total; i++) {
  const page = doc.getPage(i)
  const w = page.getWidth()
  const h = page.getHeight()
  const header = `HMX 工业互联网平台 - ${groupOf[i] || '首页'}`
  const footer = `第 ${i + 1} 页 / 共 ${total} 页`
  page.drawText(header, {
    x: (w - font.widthOfTextAtSize(header, 9)) / 2,
    y: h - 26,
    size: 9,
    font,
    color: gray,
  })
  page.drawText(footer, {
    x: (w - font.widthOfTextAtSize(footer, 9)) / 2,
    y: 18,
    size: 9,
    font,
    color: gray,
  })
}

const saved = await doc.save()
writeFileSync(pdfPath, saved)
console.log(`outline + header/footer written: ${pdfPath} (${Math.round(saved.length / 1024 / 1024)} MB)`)