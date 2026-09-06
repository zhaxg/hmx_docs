import { onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useRoute } from 'vitepress'

declare global {
  interface Window {
    mermaid?: {
      initialize(opts: Record<string, unknown>): void
      run(opts: { nodes: Element[] }): Promise<void>
    }
  }
}

let rendering = false

async function renderMermaid() {
  if (rendering) return
  const mermaid = window.mermaid
  if (!mermaid) return

  rendering = true
  try {
    mermaid.initialize({ startOnLoad: false, theme: 'default' })

    // 将 <code class="language-mermaid"> 替换为 <div class="mermaid">
    document.querySelectorAll('code.language-mermaid').forEach((el) => {
      const pre = el.parentElement
      if (!pre || pre.getAttribute('data-mermaid') === 'done') return

      const div = document.createElement('div')
      div.className = 'mermaid'
      div.textContent = el.textContent
      pre.replaceWith(div)
      pre.setAttribute('data-mermaid', 'done')
    })

    const nodes = document.querySelectorAll('.mermaid:not([data-processed])')
    if (nodes.length) {
      await mermaid.run({ nodes: Array.from(nodes) })
    }
  } finally {
    rendering = false
  }
}

export function useMermaid() {
  const route = useRoute()

  onMounted(() => {
    renderMermaid()
    watch(() => route.path, () => nextTick(renderMermaid))
  })

  onUnmounted(() => {})
}
