import { onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useRoute } from 'vitepress'

let mermaidApi: any = null
let rendering = false

async function loadMermaid() {
  if (mermaidApi) return mermaidApi
  const mod = await import('mermaid')
  mermaidApi = mod.default || mod
  mermaidApi.initialize({
    startOnLoad: false,
    securityLevel: 'loose',
    theme: 'default',
    flowchart: {
      useMaxWidth: false,
      htmlLabels: true,
      nodeSpacing: 30,
      rankSpacing: 40,
    },
    fontFamily: 'Arial, sans-serif',
    themeVariables: { fontSize: '18px' }
  })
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

      // 图表容器
      const chart = document.createElement('div')
      chart.className = 'mermaid-chart'

      const mermaidDiv = document.createElement('div')
      mermaidDiv.className = 'mermaid'
      mermaidDiv.textContent = code
      chart.appendChild(mermaidDiv)

      // 点击图表触发弹窗
      chart.style.cursor = 'pointer'
      chart.onclick = () => openMermaidDialog(code)

      wrapper.append(chart)
      el.replaceWith(wrapper)

      // 页面图表无需缩放，宽度已由 CSS 控制
    })

    const nodes = document.querySelectorAll('.mermaid:not([data-processed])')
    if (nodes.length) await mermaid.run({ nodes: Array.from(nodes) })

    // 页面图表：宽度自适应内容区域，不超出
    document.querySelectorAll('.mermaid-chart svg').forEach((svg) => {
      svg.style.width = '100%'
      svg.style.maxWidth = '100%'
      svg.style.height = 'auto'
    })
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
