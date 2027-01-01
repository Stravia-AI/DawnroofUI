const maxHtmlBytes = 256 * 1024

export async function renderMath(source: string, displayMode: boolean) {
  if (!source || source.length > 4096) throw new Error('公式长度超限')
  // 禁止在不可信公式中定义宏，避免在检查 HTML 体积之前就产生大量展开内容。
  if (/\\(?:[egx]?def|newcommand|renewcommand|providecommand)\b/.test(source)) throw new Error('不支持自定义宏')
  const { default: katex } = await import('katex')
  const html = katex.renderToString(source, {
    displayMode, trust: false, throwOnError: true, maxExpand: 500, maxSize: 16,
    strict: code => code === 'unicodeTextInMathMode' ? 'ignore' : 'error',
  })
  if (html.length > maxHtmlBytes || new TextEncoder().encode(html).byteLength > maxHtmlBytes) throw new Error('公式输出超限')
  return html
}
