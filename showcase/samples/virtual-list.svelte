<script lang="ts">
import VirtualList from '@dawnroof/ui/components/virtual-list'
import { onDestroy } from 'svelte'
import { Button } from '@dawnroof/ui/ui/button'
import { beginPointerDrag } from '@dawnroof/ui/utils/pointer-drag'
import { startDragAutoscroll } from '@dawnroof/ui/utils/drag-autoscroll'

let items = $state.raw(Array.from({ length: 10000 }, (_, i) => `记录 ${i + 1}`))
let scroller = $state<HTMLElement>()
let list = $state<{ scrollToKey(key: string): boolean }>()

function move(index: number, to: number) {
  if (to < 0 || to >= items.length) return
  const next = items.slice()
  next.splice(to, 0, ...next.splice(index, 1))
  items = next
}

let abort: (() => void) | undefined
onDestroy(() => abort?.())

function drag(event: PointerEvent, index: number) {
  let stop: () => void
  const handle = beginPointerDrag(event, {
    source: event.currentTarget as HTMLElement, zoneSelector: '[data-position]',
    onStart: () => { stop = startDragAutoscroll() },
    onCancel: () => stop(),
    onDrop(zone) {
      stop()
      if (!zone) return
      move(index, Number(zone.getAttribute('data-position')))
    },
  })
  if (handle) abort = handle
}
</script>

<div class="flex flex-wrap items-center gap-3">
  <Button variant="outline" onclick={() => list?.scrollToKey('记录 5000')}>定位第 5000 条记录</Button>
  <span class="text-sm text-muted-foreground">拖动或按 ↑ ↓ 调整顺序</span>
</div>
<div class="h-56 overflow-auto rounded-md border" bind:this={scroller}>
  <VirtualList {items} {scroller} bind:this={list} itemKey={item => item} estimateSize={() => 36} endThreshold={-1}>
    {#snippet row(item, index)}
      <button class="flex h-9 w-full touch-none items-center gap-3 border-b bg-card px-3 text-sm hover:bg-muted data-drag-over:bg-accent"
        data-position={index} onpointerdown={event => drag(event, index)}
        onkeydown={event => {
          if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return
          event.preventDefault()
          const to = index + (event.key === 'ArrowUp' ? -1 : 1)
          move(index, to)
        }}>
        <span aria-hidden="true" class="text-muted-foreground">⠿</span>{item}
      </button>
    {/snippet}
  </VirtualList>
</div>
