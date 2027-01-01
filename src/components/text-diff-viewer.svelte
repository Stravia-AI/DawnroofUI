<script lang="ts">
import { MergeView, unifiedMergeView } from '@codemirror/merge'
import { EditorView } from '@codemirror/view'
import { diffLines } from 'diff'
import EditorFrame from '../internal/editor-frame.svelte'
import { editorBase } from '../internal/editor-base.js'
import type { TextDiffViewerProps } from './workflow-types.js'

let {
  original,
  modified,
  leftTitle,
  rightTitle,
  showStats = true,
  labels,
  phrases,
  mode = $bindable('split'),
  wrap = $bindable(true),
  collapse = $bindable(false),
  expanded = $bindable(false),
  ...frame
}: TextDiffViewerProps = $props()
let text = $derived({
  split: '并排',
  unified: '统一',
  wrap: '自动换行',
  collapse: '折叠未改动',
  added: '新增',
  removed: '删除',
  ...labels,
})
let host: HTMLDivElement

// 按行计数而非合并视图的视觉块；大范围替换超出计算预算时不显示统计。
let stats = $derived.by(() => {
  if (!showStats) return
  const parts = diffLines(original, modified, { stripTrailingCr: true, maxEditLength: 2048 })
  if (!parts) return
  let added = 0,
    removed = 0
  for (const part of parts) {
    if (part.added) added += part.count
    if (part.removed) removed += part.count
  }
  return { added, removed }
})

$effect(() => {
  const extensions = [editorBase(true, phrases), wrap ? EditorView.lineWrapping : []]
  const collapseUnchanged = collapse ? { margin: 3, minSize: 4 } : undefined
  const view =
    mode === 'split'
      ? new MergeView({
          parent: host,
          collapseUnchanged,
          a: { doc: original, extensions },
          b: { doc: modified, extensions },
        })
      : new EditorView({
          parent: host,
          doc: modified,
          extensions: [extensions, unifiedMergeView({ original, collapseUnchanged, mergeControls: false })],
        })
  return () => view.destroy()
})
</script>

<EditorFrame {...frame} {labels} bind:expanded>
  {#snippet toolbar()}
    <button type="button" aria-pressed={mode === 'split'} onclick={() => (mode = 'split')}>{text.split}</button>
    <button type="button" aria-pressed={mode === 'unified'} onclick={() => (mode = 'unified')}>{text.unified}</button>
    <button type="button" aria-pressed={wrap} onclick={() => (wrap = !wrap)}>{text.wrap}</button>
    <button type="button" aria-pressed={collapse} onclick={() => (collapse = !collapse)}>{text.collapse}</button>
    {#if stats}
      <span><b title={text.added}>+{stats.added}</b> <b title={text.removed}>−{stats.removed}</b></span>
    {/if}
  {/snippet}
  {#if leftTitle || rightTitle}
    <div class="titles" class:unified={mode === 'unified'}>
      {#if mode === 'unified'}
        <strong>{[leftTitle, rightTitle].filter(Boolean).join(' → ')}</strong>
      {:else}
        <strong>{leftTitle}</strong><strong>{rightTitle}</strong>
      {/if}
    </div>
  {/if}
  <div class="diff" bind:this={host}></div>
</EditorFrame>

<style>
b:first-child {
  color: var(--success);
}
b:last-child {
  color: var(--destructive);
}
.titles {
  flex: none;
  display: grid;
  grid-template-columns: 1fr 1fr;
  border-bottom: 1px solid var(--border);
}
.titles.unified {
  grid-template-columns: minmax(0, 1fr);
}
strong {
  padding: 0.5rem 0.75rem;
  font-size: 0.8125rem;
  overflow-wrap: anywhere;
}
strong + strong,
.diff :global(.cm-mergeViewEditor + .cm-mergeViewEditor) {
  border-inline-start: 1px solid var(--border);
}
.diff {
  flex: 1 1 auto;
  min-height: 0;
  max-height: var(--editor-pane-max, none);
  overflow: auto;
}
</style>
