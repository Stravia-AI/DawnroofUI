export async function renderMath(source: string, displayMode: boolean) {
  if (!source || source.length > 4096) throw new Error('公式长度超限')
  const { default: katex } = await import('katex')
  return katex.renderToString(source, {
    displayMode, trust: false, throwOnError: true, strict: 'error', maxExpand: 500, maxSize: 16,
  })
}
