<script lang="ts">
import { getShellContext } from '../utils/shell-context.js'
import type { RouteTabItem } from './layout-types.js'
let { items, current, variant = 'line', sticky = false, ariaLabel = '页面导航', onnavigate }: {
  items: readonly RouteTabItem[]
  current: string
  variant?: 'line' | 'pill'
  sticky?: boolean
  ariaLabel?: string
  onnavigate?: (item: RouteTabItem, event: MouseEvent) => void
} = $props()

const shell = getShellContext()
let bar: HTMLDivElement
let nav: HTMLElement
let sentinel = $state<HTMLDivElement>()
let stuck = $state(false)
let left = $state(false)
let right = $state(false)

function edges() {
  left = nav.scrollLeft > 1
  right = nav.scrollWidth - nav.clientWidth - nav.scrollLeft > 1
}

$effect(() => {
  const selected = items.findIndex(item => item.id === current)
  // 只滚动页签自身，避免联动主区、破坏吸顶锚点避让。
  const link = nav.children[selected]
  if (link && nav.scrollWidth > nav.clientWidth) {
    const box = link.getBoundingClientRect()
    const viewport = nav.getBoundingClientRect()
    if (box.left < viewport.left) nav.scrollLeft += box.left - viewport.left
    else if (box.right > viewport.right) nav.scrollLeft += box.right - viewport.right
  }
  edges()
})

$effect(() => {
  const root = shell.scrollRoot ?? bar.closest<HTMLElement>('.shell-main')
  const host = root ?? bar.parentElement!
  const pinned = sticky
  const resize = new ResizeObserver(() => {
    edges()
    if (pinned) host.style.setProperty('--sticky-tabs-height', `${bar.offsetHeight}px`)
  })
  resize.observe(bar)
  const observer = new IntersectionObserver(([entry]) => {
    stuck = !entry.isIntersecting && entry.boundingClientRect.bottom <= (entry.rootBounds?.top ?? 0)
  }, { root })
  if (pinned && sentinel) observer.observe(sentinel)
  return () => {
    observer.disconnect()
    resize.disconnect()
    if (pinned) host.style.removeProperty('--sticky-tabs-height')
  }
})
</script>

{#if sticky}<div bind:this={sentinel} class="route-tab-sentinel" aria-hidden="true"></div>{/if}
<div class="route-tab-bar" bind:this={bar} data-variant={variant} data-sticky={sticky} data-stuck={sticky && stuck}>
  <nav bind:this={nav} class="route-tabs" aria-label={ariaLabel} onscroll={edges} data-left={left} data-right={right}>
    {#each items as item (item.id)}
      {@const active = current === item.id}
      <a href={item.href} aria-current={active ? 'page' : undefined} data-state={active ? 'active' : 'inactive'}
        onclick={(event) => onnavigate?.(item, event)}>
        {item.label}
        {#if item.badge != null}<span class="rounded bg-muted px-1 text-xs tabular-nums">{item.badge}</span>{/if}
      </a>
    {/each}
  </nav>
</div>
