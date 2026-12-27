/** 首屏和服务端内容默认可见，仅对视口外元素添加进入动画。 */
export function reveal(node: HTMLElement) {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')
  if (node.getBoundingClientRect().top < window.innerHeight || reduced?.matches || typeof IntersectionObserver === 'undefined') {
    node.classList.add('is-visible')
    return
  }

  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return
    observer.disconnect()
    node.classList.add('is-visible')
    if (!reduced?.matches) node.animate?.([{ opacity: 0, translate: '0 6px' }, { opacity: 1, translate: '0 0' }], {
      duration: 220, easing: 'ease-out',
    })
  })
  observer.observe(node)
  return { destroy: () => observer.disconnect() }
}
