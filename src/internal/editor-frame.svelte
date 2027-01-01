<script lang="ts">
import type { Snippet } from 'svelte'
import type { EditorFrameProps } from '../components/workflow-types.js'
import { openEditorDialog } from './editor-dialog.js'

let {
  toolbar,
  children,
  height,
  minHeight,
  maxHeight,
  fill,
  expandable = true,
  expanded = $bindable(false),
  onexpandedchange,
  labels,
}: EditorFrameProps & { toolbar: Snippet; children: Snippet } = $props()
let dialog: HTMLDialogElement
let focused = $derived(expandable && expanded)
let expand = $derived(labels?.expand ?? '放大')

function toggle(next: boolean) {
  expanded = next
  onexpandedchange?.(next)
}

$effect(() => {
  if (focused) return openEditorDialog(dialog, () => toggle(false))
})
</script>

<dialog
  bind:this={dialog}
  role={focused ? undefined : 'presentation'}
  aria-modal={focused || undefined}
  aria-label={focused ? expand : undefined}
>
  <div
    class="frame"
    class:sized={focused || fill || !!height || !!minHeight || !!maxHeight}
    style:height={focused ? '100%' : (height ?? (fill ? '100%' : undefined))}
    style:min-height={focused ? undefined : minHeight}
    style:max-height={focused ? undefined : maxHeight}
  >
    <div class="tools">
      {@render toolbar()}
      {#if expandable}
        <button type="button" aria-pressed={focused} onclick={() => toggle(!focused)}>
          {focused ? (labels?.exitExpand ?? '退出放大') : expand}
        </button>
      {/if}
    </div>
    {@render children()}
  </div>
</dialog>

<style>
dialog:not([open]) {
  display: contents;
}
dialog:modal {
  position: fixed;
  inset: clamp(0.5rem, 2vmin, 1.5rem);
  z-index: 50;
  margin: 0;
  padding: 0;
  border: 0;
  width: auto;
  height: auto;
  max-width: none;
  max-height: none;
  border-radius: var(--radius);
  background: var(--card);
}
dialog::backdrop {
  background: color-mix(in srgb, var(--foreground) 28%, transparent);
}
:global(body):has(dialog:modal) {
  overflow: hidden;
}
.frame {
  display: flex;
  flex-direction: column;
  min-height: 0;
  box-sizing: border-box;
  container-type: inline-size;
  width: 100%;
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--card);
  color: var(--foreground);
}
.frame:not(.sized) {
  --editor-pane-min: 14rem;
  --editor-pane-max: 32rem;
}
.tools {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem;
  padding: 0.5rem;
  font-size: 0.8125rem;
  color: var(--muted-foreground);
  background: var(--muted);
  border-bottom: 1px solid var(--border);
}
.tools :global(button) {
  padding: 0.375rem 0.625rem;
  border-radius: calc(var(--radius) * 0.75);
  cursor: pointer;
}
.tools :global(button:hover) {
  color: var(--foreground);
}
.tools :global(button[aria-pressed='true']) {
  background: var(--brand-soft);
  color: var(--brand);
}
.tools :global(button:focus-visible) {
  outline: 2px solid var(--ring);
}
.tools :global(span) {
  margin-inline-start: auto;
  padding: 0 0.5rem;
  font-variant-numeric: tabular-nums;
}
</style>
