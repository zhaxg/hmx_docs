# HiMind 工业互联网平台 - 技术文档

基于 [VitePress](https://vitepress.dev/) 构建的 工业互联网平台 技术文档站点。

> **原始代码位置**：`../hmx`（与本仓库同级的 `hmx` 目录，即 `D:\gitRepos\hmx`）。本文档站所描述的平台代码来源与位置均以该目录为准。

## 快速开始

```bash
# 安装依赖
npm install

# 本地开发
npm run dev

# 构建
npm run build

# 预览构建产物
npm run preview
```

## PDF 导出

```bash
npm run export
```

导出流程由 `scripts/pdfexp.ps1` 驱动，依次执行：

1. `pdfexp-config.ts` — Puppeteer 渲染页面为 PDF
2. `pdfexp-sidebar.ts` — 提取 sidebar 结构
3. `pdfexp-outline.py` — 扫描 PDF 文本，重建书签层级
4. `pdfexp-stamp.mjs` — 写入书签 + 页眉页脚

输出位置：`dist/pdfs/hmx-*.pdf`

## 图片压缩

```bash
node scripts/zhaxg-images-compress.mjs --quality 80 --format jpeg --resize 1200
```

压缩后的图片输出到 `docs/assets/media/compressed/`，对比效果后手动替换。

## 项目结构

```
├── docs/                  # Markdown 源文件
│   └── assets/media/      # 图片（JPEG 格式，1200px 宽）
├── scripts/               # 构建与导出脚本
│   ├── pdfexp.ps1         # PDF 导出入口
│   ├── pdfexp-config.ts   # PDF 导出配置
│   ├── pdfexp-sidebar.ts  # Sidebar 提取
│   ├── pdfexp-outline.py  # 书签重建
│   ├── pdfexp-stamp.mjs   # 书签 + 页眉页脚写入
│   └── zhaxg-images-compress.mjs # 图片压缩工具
├── .vitepress/
│   ├── config.ts          # VitePress 配置
│   └── theme/             # 自定义主题
└── dist/                  # 构建产物（已 gitignore）
```

红河谷 & 红谷软件 版权所有 2026