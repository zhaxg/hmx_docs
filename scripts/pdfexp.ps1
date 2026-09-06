$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')

Write-Host '>>> Exporting PDF ...' -ForegroundColor Cyan
npx press-export-pdf export . --outDir dist/pdfs -c scripts/pdfexp-config.ts --pdfOutlines false

$pdf = Get-ChildItem dist/pdfs/vitepress-*.pdf | Sort-Object Name | Select-Object -Last 1
if (-not $pdf) { throw 'no vitepress-*.pdf found' }

Write-Host '>>> Building sidebar ...' -ForegroundColor Cyan
node scripts/pdfexp-sidebar.ts

Write-Host '>>> Fixing outline ...' -ForegroundColor Cyan
python scripts/pdfexp-outline.py

Write-Host '>>> Writing outline + header/footer ...' -ForegroundColor Cyan
node scripts/pdfexp-stamp.mjs

$newName = $pdf.Name -replace '^vitepress-', 'hmx-'
Rename-Item $pdf.FullName (Join-Path $pdf.DirectoryName $newName)

# 清理中间产物
Get-ChildItem dist/pdfs/vitepress-*.pdf -ErrorAction SilentlyContinue | Remove-Item
Remove-Item dist/pdfs/sidebar.json -ErrorAction SilentlyContinue
Remove-Item dist/pdfs/outline.json -ErrorAction SilentlyContinue

Write-Host ">>> Done: dist/pdfs/$newName" -ForegroundColor Green
