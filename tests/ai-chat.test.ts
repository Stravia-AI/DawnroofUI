import { expect, spyOn, test } from 'bun:test'
import './svelte-ssr.js'
import { createRawSnippet } from 'svelte'
import { render } from 'svelte/server'
import { compile } from 'svelte/compiler'
import { JSDOM } from 'jsdom'
import createDOMPurify from 'dompurify'
import { parseSafeMarkdown } from '../src/utils/safe-markdown.js'
import { createStreamingReveal } from '../src/utils/streaming-reveal.js'
import { suggestionAt } from '../src/internal/chat.js'
import { renderMath } from '../src/rich-markdown/math.js'
import { highlight } from '../src/rich-markdown/highlight.js'
import { acceptsDiagram, checkDiagramSize, sanitizeDiagram } from '../src/rich-markdown/diagram.js'

test('真实挂载：组合键、禁用候选与还焦、内容变矮时跟随、卸载清理 1200ms 定时器', async () => {
  const client = Bun.spawn([process.execPath, '--conditions=browser', 'tests/chat-client.ts'], {
    cwd: import.meta.dirname + '/..', stderr: 'pipe',
  })
  const stderr = await new Response(client.stderr).text()
  expect(await client.exited, stderr).toBe(0)
  expect(stderr).toBe('')
}, 15000)

test('候选只匹配光标所在词，忽略邮箱和路径', () => {
  expect(suggestionAt('给 @林 发送', 4)).toEqual({ trigger: '@', query: '林', start: 2, end: 4 })
  expect(suggestionAt('/翻译', 3)?.query).toBe('翻译')
  expect(suggestionAt('a@b', 3)).toBeNull()
  expect(suggestionAt('a/b', 3)).toBeNull()
})

test('流式控制器按字素显现，结束直出，销毁后不再调度', () => {
  const updates: string[] = []
  const oldRequest = globalThis.requestAnimationFrame
  const oldCancel = globalThis.cancelAnimationFrame
  let callback: FrameRequestCallback | undefined
  globalThis.requestAnimationFrame = fn => { callback = fn; return 1 }
  globalThis.cancelAnimationFrame = () => { callback = undefined }
  try {
    const reveal = createStreamingReveal({ onupdate: text => updates.push(text) })
    reveal.push('👩‍💻开发')
    callback!(performance.now())
    expect(updates).toEqual(['👩‍💻'])
    reveal.flush()
    expect(updates.at(-1)).toBe('👩‍💻开发')
    reveal.push('后续')
    expect(callback).toBeDefined()
    reveal.destroy()
    reveal.push('已卸载')
    expect(callback).toBeUndefined()
    const instant = createStreamingReveal({ reducedMotion: true, onupdate: text => updates.push(text) })
    instant.push('直接显示')
    expect(updates.at(-1)).toBe('直接显示')
    instant.dispose()
  } finally {
    globalThis.requestAnimationFrame = oldRequest
    globalThis.cancelAnimationFrame = oldCancel
  }
})

test('原解析结果不变；扩展模式区分完整公式、未闭合公式及围栏', () => {
  const fence = '```mermaid\nflowchart LR\nA --> B'
  const code = { type: 'code', language: 'mermaid', code: 'flowchart LR\nA --> B' } as const
  expect(parseSafeMarkdown(fence).blocks).toEqual([code])
  expect(parseSafeMarkdown(fence, { trackFences: true }).blocks).toEqual([{ ...code, incomplete: true }])
  expect(parseSafeMarkdown(fence + '\n```', { trackFences: true }).blocks).toEqual([code])
  expect(parseSafeMarkdown('$$\nx^2', { math: true }).blocks[0]).toMatchObject({ incomplete: true, math: true, code: 'x^2' })
  expect(parseSafeMarkdown('$$x^2$$', { math: true }).blocks[0]).toEqual({ type: 'code', math: true, language: null, code: 'x^2' })
})

test('KaTeX 不允许创建不可信链接或外部资源，语法错误交由组件降级', async () => {
  const html = await renderMath(String.raw`\href{javascript:alert(1)}{x}\includegraphics{https://example.org/img}`, true)
  expect(JSDOM.fragment(html).querySelector('a,img,[href],[src]')).toBeNull()
  expect(await renderMath('x^2', false)).toContain('class="katex"')
  await expect(renderMath('\\frac{', true)).rejects.toThrow()
})

test('无语言的代码栏仍为操作按钮保留左侧占位', async () => {
  const { default: SafeMarkdown } = await import('../src/components/safe-markdown.svelte')
  const codeActions = createRawSnippet(() => ({ render: () => '<button>复制</button>' }))
  const html = render(SafeMarkdown, { props: { markdown: '```\n正文\n```', codeActions } }).body
  const toolbar = JSDOM.fragment(html).querySelector('.justify-between')!
  expect(toolbar.firstElementChild?.localName).toBe('span')
  expect(toolbar.firstElementChild?.textContent).toBe('')
  expect(toolbar.lastElementChild?.localName).toBe('button')
})

test('KaTeX 允许数学模式的中文，但不放开其他严格检查和链接', async () => {
  const html = await renderMath('平均 = 1', true)
  expect(JSDOM.fragment(html).querySelector('.katex-html')?.textContent).toContain('平均')
  await expect(renderMath('a%无换行', true)).rejects.toThrow(/commentAtEnd/)
  for (const formula of [String.raw`\url{javascript:alert(1)}`, String.raw`\href{https://example.org}{x}`]) {
    const fragment = JSDOM.fragment(await renderMath(formula, false))
    expect(fragment.querySelector('a,[href],[src]')).toBeNull()
  }
})

test.each([
  '\\def1{x}1', '\\gdef2{x}2', '\\edef3{x}3', '\\xdef4{x}4',
  '\\let1=x1', '\\futurelet2+z2', '\\global\\let\\a=x\\a',
  '\\newcommand1{x}', '\\renewcommand2{x}', '\\providecommand3{x}',
])('Markdown 行内和块公式在 KaTeX 展开前拒绝 %s，前后公式正常', async source => {
  const markdown = `前 $平均 = 1$ 中 $${source}$ 后\n\n$$${source}$$\n\n$$\\frac{1}{2}\\longrightarrow x^2$$`
  const { blocks } = parseSafeMarkdown(markdown, { math: true })
  const [paragraph, block, after] = blocks
  if (paragraph.type !== 'paragraph' || block.type !== 'code' || after.type !== 'code') throw new Error('公式未按预期分块')
  const [before, inline] = paragraph.tokens.filter(token => token.type === 'code')
  expect([before.math, inline.math, block.math, after.math]).toEqual([true, true, true, true])
  expect([inline.code, block.code]).toEqual([source, source])

  const { default: katex } = await import('katex')
  const render = spyOn(katex, 'renderToString')
  try {
    expect(await renderMath(before.code, false)).toContain('平均')
    await expect(renderMath(inline.code, false)).rejects.toThrow('不支持自定义宏')
    await expect(renderMath(block.code, true)).rejects.toThrow('不支持自定义宏')
    expect(await renderMath(after.code, true)).toContain('class="katex-display"')
    expect(render.mock.calls.map(([text]) => text)).toEqual(['平均 = 1', '\\frac{1}{2}\\longrightarrow x^2'])
  } finally {
    render.mockRestore()
  }
})

test('KaTeX 渲染前拦截嵌套宏，渲染后限制 HTML 字节数', async () => {
  const nested = String.raw`\def\a{${'x'.repeat(100)}}\def\b{${'\\a'.repeat(80)}}\b\b`
  await expect(renderMath(nested, true)).rejects.toThrow('不支持自定义宏')
  await expect(renderMath('\\sqrt{x}'.repeat(380), true)).rejects.toThrow('公式输出超限')
})

test('Mermaid 仅在语句边界拦截指令，节点和消息中的相同单词可用', () => {
  expect(acceptsDiagram('flowchart LR\n A[Fetch Data] --> B[Parse URL]')).toBe(true)
  expect(acceptsDiagram('sequenceDiagram\nA->>B: Click Image Icon Link Callback')).toBe(true)
  for (const label of ['Data', 'URL', 'Class', 'Style', 'Click', 'Link', 'Image', 'Icon', 'Callback']) {
    expect(acceptsDiagram(`graph LR; A[${label}] --> B[Read ${label}]`)).toBe(true)
  }
  for (const command of ['click', 'classDef', 'class', 'style', 'linkStyle', 'link', 'links', 'href', 'callback', 'image', 'icon']) {
    for (const boundary of ['\n  ', ';', ';\t']) expect(acceptsDiagram(`graph LR\nA --> B${boundary}${command} A test`)).toBe(false)
  }
  for (const resource of ['javascript:alert(1)', 'Data:text/html,x', 'vbscript :x', 'url (#id)', 'URL(x)']) {
    expect(acceptsDiagram(`graph LR\nA[${resource}] --> B`)).toBe(false)
  }
})

test('净化后的时序图按实际 actor 元素着色和居中，消息和流程虚线不依赖内联样式', async () => {
  const { window } = new JSDOM()
  const { document } = window
  // 取自 Chromium 中 Mermaid 的结构，保留会被净化器移除的原始样式。
  const svg = sanitizeDiagram(`<svg viewBox="-50 -10 650 403">
    <rect class="actor actor-top" width="150" height="65"/>
    <text x="75" y="32.5" class="actor actor-box" style="text-anchor:middle"><tspan x="75">客户端</tspan></text>
    <line class="messageLine1" style="stroke-dasharray:3,3"/><path class="edge-pattern-dotted"/>
    <g class="edgeLabel"><rect/></g></svg>`, createDOMPurify(window))
  expect(svg).not.toContain('style=')
  const component = await Bun.file(import.meta.dirname + '/../src/rich-markdown/diagram.svelte').text()
  const style = document.createElement('style')
  style.textContent = compile(component, { cssHash: () => 'fixture' }).css!.code
  document.head.append(style)
  document.body.innerHTML = `<div class="chart fixture">${svg}</div>`
  const prop = (selector: string, name: string) => window.getComputedStyle(document.querySelector(selector)!).getPropertyValue(name)
  expect(prop('rect.actor', 'fill')).toBe('var(--brand-soft)')
  expect(prop('text.actor', 'text-anchor')).toBe('middle')
  expect(prop('.messageLine1', 'stroke-dasharray')).toBe('3 3')
  expect(prop('.edge-pattern-dotted', 'stroke-dasharray')).toBe('2 2')
  expect(prop('.edgeLabel rect', 'fill')).toBe(prop('.chart', 'background'))
  window.close()
})

test('Mermaid 配置、交互和大小限制在布局前生效，SVG 仅保留本地几何与箭头', () => {
  expect(acceptsDiagram('flowchart LR\n A --> B')).toBe(true)
  for (const unsafe of ['click A "https://example.org"', 'A[<script>alert(1)</script>]', '%%{init: {}}%%', 'A@{ img: "//example.org" }', 'x'.repeat(8193)]) {
    expect(acceptsDiagram('graph TD\n' + unsafe)).toBe(false)
  }
  expect(() => checkDiagramSize({ getVertices: () => new Map(Array.from({ length: 121 }, (_, i) => [i, i])) })).toThrow()
  const dom = new JSDOM()
  const svg = sanitizeDiagram(`<svg viewBox="0 0 10 10" onload="evil()"><script>evil()</script><style>rect{fill:red}</style>
    <foreignObject><img src="x" onerror="evil()"/></foreignObject><a href="javascript:evil()"><text>节点</text></a>
    <marker id="arrow"/><path onclick="evil()" style="fill:url(x)" marker-start="url(https://example.org)" marker-end="url(#arrow)"/></svg>`, createDOMPurify(dom.window))
  expect(svg).not.toMatch(/<a\b|script|style|onload|onclick|onerror|img|foreignObject|https:|href|evil/i)
  expect(svg).toContain('marker-end="url(#arrow)"')
  expect(svg).toContain('节点')
  dom.window.close()
})

test('Shiki 只返回文本令牌；富文本服务端不执行 HTML，未闭合图表和公式只显示源码', async () => {
  const code = 'const html = "<script>evil()</script>"'
  const lines = await highlight(code, 'ts')
  expect(lines?.[0].map(t => t.text).join('')).toBe(code)
  expect(lines?.[0].some(t => t.tone)).toBe(true)
  expect(await highlight(code, '__proto__')).toBeNull()
  const { RichMarkdown } = await import('@dawnroof/ui/rich-markdown')
  for (const tail of ['```mermaid\ngraph LR', '$$x^2']) {
    const markdown = `<script>bad()</script>\n\n\`\`\`ts\n${code}\n\`\`\`\n\n${tail}`
    const html = render(RichMarkdown, { props: { markdown, streaming: true } }).body
    expect(html).not.toMatch(/<script|bad\(\)|class="katex"|图表无法显示|公式无法显示/)
    expect(html).toContain('&lt;script')
    expect(html).toContain(tail.split('\n').at(-1)!)
  }
})

test('引用角标和列表拒绝非 HTTP(S) 地址，标题按文本渲染', async () => {
  const { CitationBadge, CitationList } = await import('@dawnroof/ui/rich-markdown')
  for (const url of ['javascript:evil()', 'data:text/html,x', 'vbscript:x', '//example.org', '/relative']) {
    const source = { id: 1, title: '来源', url }
    expect(render(CitationBadge, { props: { source } }).body).not.toMatch(/button|href/)
    expect(render(CitationList, { props: { sources: [source] } }).body).not.toContain('href')
  }
  const source = { id: 1, title: '<script>', url: 'https://example.org' }
  expect(render(CitationBadge, { props: { source } }).body).toContain('<button')
  const html = render(CitationList, { props: { sources: [source] } }).body
  expect(html).toContain('href="https://example.org/"')
  expect(html).not.toContain('<script>')
})
