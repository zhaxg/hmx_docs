/**
 * 批量压缩图片脚本
 * 用法：node scripts/zhaxg-images-compress.mjs [--quality 80] [--format jpeg] [--resize 1200]
 *
 * 输出到 docs/assets/media/compressed/
 */
import { readdirSync, mkdirSync, existsSync } from 'node:fs'
import { join, extname } from 'node:path'
import sharp from 'sharp'

const SRC = 'docs/assets/media'
const DST = 'docs/assets/media/compressed'

// 解析参数
const args = process.argv.slice(2)
function getArg(name, fallback) {
  const i = args.indexOf(name)
  return i !== -1 ? args[i + 1] : fallback
}
const quality = parseInt(getArg('--quality', '80'), 10)
const format = getArg('--format', 'jpeg') // jpeg, webp, png
const resize = parseInt(getArg('--resize', '1200'), 10) // max width in px, 0 = no resize

const EXTS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.tiff', '.webp'])

mkdirSync(DST, { recursive: true })

const files = readdirSync(SRC).filter(f => EXTS.has(extname(f).toLowerCase()))
console.log(`Found ${files.length} images in ${SRC}`)
console.log(`Output: ${DST}  Format: ${format}  Quality: ${quality}${resize ? '  MaxWidth: ' + resize + 'px' : ''}\n`)

let totalOrig = 0
let totalComp = 0
const results = []

for (const file of files) {
  const srcPath = join(SRC, file)
  const outName = file.replace(/\.[^.]+$/, `.${format === 'jpeg' ? 'jpg' : format}`)
  const dstPath = join(DST, outName)

  try {
    const img = sharp(srcPath)
    const meta = await img.metadata()
    const origSize = (await img.toBuffer()).length

    let pipeline = img
    if (resize && meta.width > resize) {
      pipeline = pipeline.resize({ width: resize, withoutEnlargement: true })
    }
    if (format === 'webp') {
      pipeline = pipeline.webp({ quality, effort: 4 })
    } else if (format === 'jpeg') {
      pipeline = pipeline.jpeg({ quality, mozjpeg: true })
    } else if (format === 'png') {
      pipeline = pipeline.png({ quality, compressionLevel: 9 })
    }

    const buf = await pipeline.toBuffer()
    const compSize = buf.length
    await sharp(buf).toFile(dstPath)

    totalOrig += origSize
    totalComp += compSize
    const ratio = ((1 - compSize / origSize) * 100).toFixed(1)
    results.push({ file: outName, orig: origSize, comp: compSize, ratio, w: meta.width, h: meta.height })
  } catch (err) {
    results.push({ file: outName, error: err.message })
  }
}

// 输出结果
const pad = (s, n) => String(s).padStart(n)
console.log(`${'File'.padEnd(45)} ${'Orig'.padStart(8)} ${'Comp'.padStart(8)} ${'Save'.padStart(7)} ${'Size'.padStart(12)}`)
console.log('-'.repeat(85))
for (const r of results) {
  if (r.error) {
    console.log(`${r.file.padEnd(45)} ERROR: ${r.error}`)
  } else {
    console.log(
      `${r.file.padEnd(45)} ${fmtSize(r.orig)} ${fmtSize(r.comp)} ${pad(r.ratio + '%', 7)} ${r.w}x${r.h}`
    )
  }
}
console.log('-'.repeat(85))
console.log(`${'TOTAL'.padEnd(45)} ${fmtSize(totalOrig)} ${fmtSize(totalComp)} ${pad(((1 - totalComp / totalOrig) * 100).toFixed(1) + '%', 7)}`)
console.log(`\nDone! ${results.length} images compressed to ${DST}`)

function fmtSize(bytes) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / 1024 / 1024).toFixed(1) + ' MB'
}
