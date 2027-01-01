<script lang="ts">
import type { Snippet } from 'svelte'
import ArrowDown from '@lucide/svelte/icons/arrow-down'
import { Button } from '../ui/button/index.js'

let { pinned = $bindable(true), hasNewActivity = $bindable(false), onlatest, transcript, children, jump }: {
  pinned?: boolean
  hasNewActivity?: boolean
  onlatest?: () => void
  transcript?: Snippet
  children?: Snippet
  jump?: Snippet<[() => void, boolean]>
} = $props()
let viewport = $state<HTMLDivElement>()
let body = $state<HTMLDivElement>()

function latest() {
  pinned = true
  hasNewActivity = false
  if (viewport) viewport.scrollTop = viewport.scrollHeight
  onlatest?.()
}

$effect(() => {
  const view = viewport
  const content = body
  if (!view || !content) return
  let previousTop = view.scrollTop
  let previousHeight = content.offsetHeight
  function wheel(event: WheelEvent) {
    if (event.deltaY < 0 && view && view.scrollHeight > view.clientHeight) pinned = false
  }
  function scroll() {
    if (!view) return
    if (view.scrollHeight - view.clientHeight - view.scrollTop <= 2) {
      pinned = true
      hasNewActivity = false
    } else if (view.scrollTop < previousTop) pinned = false
    previousTop = view.scrollTop
  }
  const observer = new ResizeObserver(() => {
    if (view.scrollHeight <= view.clientHeight) {
      pinned = true
      hasNewActivity = false
    }
    if (pinned) {
      view.scrollTop = view.scrollHeight
      previousTop = view.scrollTop
    } else if (content.offsetHeight > previousHeight) hasNewActivity = true
    previousHeight = content.offsetHeight
  })
  observer.observe(view)
  observer.observe(content)
  view.addEventListener('wheel', wheel, { passive: true })
  view.addEventListener('scroll', scroll)
  return () => {
    observer.disconnect()
    view.removeEventListener('wheel', wheel)
    view.removeEventListener('scroll', scroll)
  }
})
</script>

<div data-slot="chat-stream-dock" class={['flex min-h-0 min-w-0 flex-col', transcript && 'h-full']}>
  {#if transcript}
    <div bind:this={viewport} class="dawnroof-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain [overflow-anchor:none]">
      <div bind:this={body} class="flow-root">{@render transcript()}</div>
    </div>
  {/if}
  <div class={['relative shrink-0', transcript && children && 'pt-3']}>
    {#if !pinned}
      <div class="absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2">
        {#if jump}{@render jump(latest, hasNewActivity)}{:else}
          <Button variant="outline" size="sm" class="rounded-full bg-popover shadow-card" onclick={latest}>
            <ArrowDown />{hasNewActivity ? '有新消息' : '回到最新'}
          </Button>
        {/if}
      </div>
    {/if}
    {@render children?.()}
  </div>
</div>
