export interface StreamingRevealOptions {
  onupdate: (visible: string) => void
  budgetMs?: number
  reducedMotion?: boolean
}

/** push 接收增量；内部只分段待显示的尾部。结束或中止时调用 flush，卸载时调用 destroy。 */
export function createStreamingReveal({ onupdate, budgetMs = 300, reducedMotion }: StreamingRevealOptions) {
  const media = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter() : null
  let visible = ''
  let pending = ''
  let frame: number | undefined
  let deadline = 0
  let destroyed = false

  function flush() {
    if (frame !== undefined) cancelAnimationFrame(frame)
    frame = undefined
    if (destroyed || !pending) return
    visible += pending
    pending = ''
    onupdate(visible)
  }

  function reveal(now: number) {
    frame = undefined
    if (!segmenter || now >= deadline) return flush()
    const target = pending.length / Math.max(1, (deadline - now) / 16)
    let length = 0
    for (const { segment } of segmenter.segment(pending)) {
      length += segment.length
      if (length >= target) break
    }
    visible += pending.slice(0, length)
    pending = pending.slice(length)
    if (pending) frame = requestAnimationFrame(reveal)
    onupdate(visible)
  }

  function push(delta: string) {
    if (destroyed || !delta) return
    pending += delta
    if (!segmenter || typeof requestAnimationFrame !== 'function' || reducedMotion || media?.matches || !(budgetMs > 0)) return flush()
    if (frame === undefined) {
      deadline = performance.now() + budgetMs
      frame = requestAnimationFrame(reveal)
    }
  }

  function destroy() {
    destroyed = true
    media?.removeEventListener('change', flush)
    if (frame !== undefined) cancelAnimationFrame(frame)
    visible = pending = ''
    frame = undefined
  }
  media?.addEventListener('change', flush)
  return { push, flush, destroy, dispose: destroy }
}
