const maxHtmlBytes = 256 * 1024

export async function renderMath(source: string, displayMode: boolean) {
  if (!source || source.length > 4096) throw new Error('公式长度超限')
  // 与 KaTeX Lexer 的控制词 [a-zA-Z@]+ 对齐：数字和下划线已经是下一个 token。
  if (/\\(?:[egx]?def|let|futurelet|newcommand|renewcommand|providecommand)(?![a-zA-Z@])/.test(source)) {
    throw new Error('不支持自定义宏')
  }
  const { default: katex } = await import('katex')
  const html = katex.renderToString(source, {
    displayMode, trust: false, throwOnError: true, maxExpand: 500, maxSize: 16,
    strict: code => code === 'unicodeTextInMathMode' ? 'ignore' : 'error',
  })
  if (html.length > maxHtmlBytes || new TextEncoder().encode(html).byteLength > maxHtmlBytes) throw new Error('公式输出超限')
  return html
}
