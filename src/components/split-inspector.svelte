<script lang="ts">
import { onDestroy, tick, untrack, type Snippet } from 'svelte'
import { getShellContext } from '../utils/shell-context.js'
import * as Sheet from '../ui/sheet/index.js'
import { clampWidth, keyboardWidth } from '../utils/inspector.js'

let {
  open = $bindable(false), width = $bindable(440), minWidth = 360, maxWidth = 760, minMainWidth = 288,
  keepAlive = false, busy = false, label, closeLabel = '关闭', onwidthcommit, onlayout, returnFocusTo, children, inspector,
}: {
  keepAlive?: boolean
  busy?: boolean
  open?: boolean
  width?: number
  minWidth?: number
  maxWidth?: number
  minMainWidth?: number
  label: string
  closeLabel?: string
  onwidthcommit?: (widthPx: number) => void
  onlayout?: (widthPx: number, stacked: boolean) => void
  returnFocusTo?: HTMLElement | (() => HTMLElement | null)
  children: Snippet
  inspector: Snippet
} = $props()

const shell = getShellContext()
const panelId = $props.id()
let containerWidth = $state(0)
const limit = $derived(Math.min(maxWidth, containerWidth - minMainWidth))
const stacked = $derived(limit < minWidth)
const applied = $derived(clampWidth(width, minWidth, limit))
let drag = $state<{ pointer: number; start: number; initial: number; handle: HTMLElement }>()
let opener: Element | null
let panel = $state<HTMLElement>()
let handle = $state<HTMLDivElement>()
let retained = $state<HTMLDivElement>()

// 移动同一棵检查器子树，不因断点或开关重建视频和表单。
function moveInspector(target: HTMLElement) {
  const content = retained
  const home = content?.parentElement
  if (!content || !home) return
  target.append(content)
  return () => { home.append(content) }
}

$effect.pre(() => {
  const active = document.activeElement
  if (open) opener = active
  else if (untrack(() => !stacked && (panel?.contains(active) || handle?.contains(active)))) {
    void tick().then(restore)
  }
})

function restore() {
  const target = (typeof returnFocusTo === 'function' ? returnFocusTo() : returnFocusTo) ?? opener
  if (!open && target instanceof HTMLElement && target.isConnected) target.focus({ preventScroll: true })
}

$effect(() => {
  if (containerWidth) onlayout?.(stacked ? Math.min(containerWidth, maxWidth) : applied, stacked)
  if (stacked || !open) stopResize(false)
})

function stopResize(commit = true) {
  if (!drag) return
  const { pointer, handle, initial } = drag
  drag = undefined
  if (handle.hasPointerCapture(pointer)) handle.releasePointerCapture(pointer)
  if (commit && applied !== initial) onwidthcommit?.(applied)
}
onDestroy(() => stopResize(false))

function resize(event: KeyboardEvent) {
  if (drag) return
  const next = keyboardWidth(event.key, event.shiftKey, applied, minWidth, limit)
  if (next == null) return
  event.preventDefault()
  if (next !== applied) {
    width = next
    onwidthcommit?.(next)
  }
}
</script>

<div bind:clientWidth={containerWidth} class="split-inspector">
  <div class={['min-w-0 flex-1', !shell.scrollRoot && 'shell-main overflow-auto dawnroof-scroll']}>{@render children()}</div>
  {#if containerWidth > 0}
    {#if stacked}
      <Sheet.Root bind:open>
        <Sheet.Content to={shell.portalTarget} scoped={shell.scopeOverlays} width="{Math.min(containerWidth, maxWidth)}px" {closeLabel}
          onCloseAutoFocus={(event) => { event.preventDefault(); restore() }}>
          <Sheet.Title class="p-4 font-semibold">{label}</Sheet.Title>
          <div class="inspector dawnroof-scroll" inert={busy} {@attach keepAlive ? moveInspector : undefined}>
            {#if !keepAlive}{@render inspector()}{/if}
          </div>
        </Sheet.Content>
      </Sheet.Root>
    {:else if open}
      <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions (可调节分隔条按 ARIA Window Splitter 模式接受键盘操作) -->
      <div bind:this={handle} class="handle" role="separator" tabindex="0" aria-label={label} aria-orientation="vertical"
        aria-controls={panelId} aria-valuemin={minWidth} aria-valuemax={limit} aria-valuenow={applied}
        aria-valuetext="{applied}px" data-dragging={!!drag} onkeydown={resize}
        onpointerdown={(event) => {
          if (drag || event.button !== 0) return
          event.currentTarget.setPointerCapture(event.pointerId)
          drag = { handle: event.currentTarget, pointer: event.pointerId, start: event.clientX, initial: applied }
        }}
        onpointermove={(event) => {
          if (drag?.pointer === event.pointerId) width = clampWidth(drag.initial + drag.start - event.clientX, minWidth, limit)
        }}
        onpointerup={(event) => { if (drag?.pointer === event.pointerId) stopResize() }}
        onpointercancel={(event) => { if (drag?.pointer === event.pointerId) stopResize(false) }}
        onlostpointercapture={(event) => { if (drag?.pointer === event.pointerId) stopResize(false) }}></div>
    {/if}
  {/if}
  {#if keepAlive || (containerWidth > 0 && !stacked && open)}
    {@const inactive = !containerWidth || stacked || !open}
    <aside bind:this={panel} id={panelId} aria-label={label} hidden={inactive} inert={inactive || busy}
      style:width="{applied}px" class="inspector dawnroof-scroll">
      {#if keepAlive}<div bind:this={retained}>{@render inspector()}</div>{:else}{@render inspector()}{/if}
    </aside>
  {/if}
</div>

<style>
.split-inspector { display: flex; min-width: 0; min-height: 0; flex: 1; }
.inspector { container: inspector / inline-size; min-height: 0; overflow: auto; }
aside.inspector { flex-shrink: 0; background: var(--inspector-surface, transparent); }
.handle {
  --hit: 14px;
  position: relative;
  z-index: 1;
  flex: 0 0 var(--hit);
  margin-inline: calc(var(--hit) / -2);
  cursor: col-resize;
  touch-action: none;
  user-select: none;
}
.handle::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 50%;
  width: 1px;
  background: var(--inspector-divider, var(--border));
}
.handle:is(:hover, :focus, [data-dragging='true'])::before { width: 2px; background: var(--brand-mid); }
@media (pointer: coarse) { .handle { --hit: 28px; } }
</style>
