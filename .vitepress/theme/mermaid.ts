import { onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useRoute } from 'vitepress'

let mermaidApi: any = null
let rendering = false

async function loadMermaid() {
  if (mermaidApi) return mermaidApi
  const mod = await import('mermaid')
  mermaidApi = mod.default || mod
  mermaidApi.initialize({ startOnLoad: false, theme: 'default' })
  return mermaidApi
}

async function renderMermaid() {
  if (rendering) return
  rendering = true
  try {
    const mermaid = await loadMermaid()

    document.querySelectorAll('div.language-mermaid').forEach((el) => {
      if (el.getAttribute('data-mermaid') === 'done') return
      const codeEl = el.querySelector('code')
      if (!codeEl) return
      const code = codeEl.textContent || ''

      // 包装容器
      const wrapper = document.createElement('div')
      wrapper.className = 'mermaid-wrapper'

      // 工具栏
      const toolbar = document.createElement('div')
      toolbar.className = 'mermaid-toolbar'

      let scale = 1.2

      const label = document.createElement('span')
      label.className = 'mermaid-scale-label'
      label.textContent = '120%'

      const btnOut = document.createElement('button')
      btnOut.className = 'mermaid-toolbar-btn'
      btnOut.textContent = '−'
      btnOut.title = '缩小'

      const btnIn = document.createElement('button')
      btnIn.className = 'mermaid-toolbar-btn'
      btnIn.textContent = '+'
      btnIn.title = '放大'

      const btnPop = document.createElement('button')
      btnPop.className = 'mermaid-toolbar-btn'
      btnPop.textContent = '⛶'
      btnPop.title = '弹出查看'

      toolbar.append(btnOut, label, btnIn, btnPop)

      // 图表容器
      const chart = document.createElement('div')
      chart.className = 'mermaid-chart'

      const mermaidDiv = document.createElement('div')
      mermaidDiv.className = 'mermaid'
      mermaidDiv.textContent = code
      chart.appendChild(mermaidDiv)

      function applyZoom() {
        chart.style.zoom = String(scale)
        label.textContent = `${Math.round(scale * 100)}%`
      }

      btnOut.onclick = () => { scale = Math.max(0.25, scale - 0.1); applyZoom() }
      btnIn.onclick = () => { scale = Math.min(1.5, scale + 0.1); applyZoom() }
      btnPop.onclick = () => openMermaidDialog(code)

      wrapper.append(toolbar, chart)
      el.replaceWith(wrapper)
    })

    const nodes = document.querySelectorAll('.mermaid:not([data-processed])')
    if (nodes.length) await mermaid.run({ nodes: Array.from(nodes) })
  } catch (e) {
    console.error('[mermaid]', e)
  } finally {
    rendering = false
  }
}

function openMermaidDialog(code: string) {
  const old = document.getElementById('mermaid-overlay')
  if (old) old.remove()

  const overlay = document.createElement('div')
  overlay.id = 'mermaid-overlay'
  overlay.className = 'mermaid-overlay'

  overlay.innerHTML = `
    <div class="mermaid-dialog">
      <div class="mermaid-dialog-header">
        <span>流程图详情</span>
        <button class="mermaid-dialog-close">✕</button>
      </div>
      <div class="mermaid-dialog-body">
        <div class="mermaid mermaid-dialog-content"></div>
      </div>
    </div>`

  document.body.appendChild(overlay)

  overlay.querySelector('.mermaid-dialog-close')!.onclick = () => overlay.remove()
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove() }

  const onEsc = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { overlay.remove(); document.removeEventListener('keydown', onEsc) }
  }
  document.addEventListener('keydown', onEsc)

  const content = overlay.querySelector('.mermaid-dialog-content')!
  content.textContent = code
  mermaidApi?.run({ nodes: [content] })
}

export function useMermaid() {
  const route = useRoute()
  onMounted(() => {
    renderMermaid()
    watch(() => route.path, () => nextTick(() => renderMermaid()))
  })
}
