import type { DOMPurify } from 'dompurify'

const limit = 120
const maxLength = 8192

/** 仅接受能在布局前统计节点的本地图种。禁止用户配置、样式、交互与资源引用。 */
export function acceptsDiagram(source: string) {
  return source.length <= maxLength && /^\s*(?:flowchart|graph|sequenceDiagram)\b/.test(source) &&
    !/%%|:::|[a-z]+:\/\/|<(?![-.=])|@\{|\b(?:javascript|data|vbscript)\s*:|\burl\s*\(/i.test(source) &&
    !/(?:^|;)[^\S\r\n]*(?:click|link|links|classDef|class|style|linkStyle|href|callback|image|icon)(?=\s|\(|$)/im.test(source)
}

export function checkDiagramSize(db: object) {
  const vertices = 'getVertices' in db && typeof db.getVertices === 'function' ? db.getVertices() :
    'getActors' in db && typeof db.getActors === 'function' ? db.getActors() : null
  const messages = 'getMessages' in db && typeof db.getMessages === 'function' ? db.getMessages() : []
  if (!(vertices instanceof Map) || !vertices.size || vertices.size > limit || messages.length > limit) throw new Error('图表规模超限')
}

/** 清除 Mermaid 注入的样式表及所有外部引用，箭头仅保留对当前 SVG 内 marker 的引用。 */
export function sanitizeDiagram(svg: string, purifier: DOMPurify) {
  const fragment = purifier.sanitize(svg, {
    ALLOWED_TAGS: ['svg', 'g', 'defs', 'marker', 'path', 'polygon', 'polyline', 'circle', 'ellipse', 'rect', 'line', 'text', 'tspan', 'title', 'desc'],
    ALLOWED_ATTR: ['id', 'class', 'viewBox', 'xmlns', 'transform', 'd', 'points', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'dx', 'dy', 'cx', 'cy', 'r', 'rx', 'ry', 'width', 'height', 'refX', 'refY', 'markerWidth', 'markerHeight', 'markerUnits', 'orient', 'marker-end', 'marker-start', 'text-anchor', 'dominant-baseline', 'stroke-dasharray', 'stroke-width'],
    ALLOW_DATA_ATTR: false, ALLOW_ARIA_ATTR: false, RETURN_DOM_FRAGMENT: true,
  })
  const root = fragment?.firstElementChild
  if (root?.localName !== 'svg' || !root.hasAttribute('viewBox') || root.querySelectorAll('*').length > 4000) throw new Error('图表不可用')
  const ids = new Set(Array.from(root.querySelectorAll('marker'), marker => marker.id))
  for (const el of root.querySelectorAll('[marker-end],[marker-start]')) {
    for (const attr of ['marker-end', 'marker-start']) {
      const id = /^url\(#([\w-]+)\)$/.exec(el.getAttribute(attr) ?? '')?.[1]
      if (!id || !ids.has(id)) el.removeAttribute(attr)
    }
  }
  return root.outerHTML
}

let serial = 0
let queue = Promise.resolve()
export function renderDiagram(source: string) {
  const job = queue.then(async () => {
    if (!acceptsDiagram(source)) throw new Error('图表格式不支持')
    const [{ default: mermaid }, { default: purifier }] = await Promise.all([import('mermaid'), import('dompurify')])
    mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', htmlLabels: false, suppressErrorRendering: true,
      maxTextSize: maxLength, maxEdges: limit, fontFamily: 'sans-serif' })
    const diagram = await mermaid.mermaidAPI.getDiagramFromText(source)
    checkDiagramSize(diagram.db)
    const { svg } = await mermaid.render(`dawnroof-chart-${++serial}`, source)
    return sanitizeDiagram(svg, purifier)
  })
  // Mermaid 的解析器共享状态，失败不能阻塞下一张图。
  queue = job.then(() => {}, () => {})
  return job
}
