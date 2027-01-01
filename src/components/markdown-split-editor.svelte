<script lang="ts">
import { untrack } from 'svelte'
import { EditorState } from '@codemirror/state'
import { EditorView, keymap } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { searchKeymap } from '@codemirror/search'
import { javascript } from '@codemirror/lang-javascript'
import { markdown } from '@codemirror/lang-markdown'
import { json } from '@codemirror/lang-json'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags } from '@lezer/highlight'
import { editorBase } from '../internal/editor-base.js'
import EditorFrame from '../internal/editor-frame.svelte'
import type { MarkdownSplitEditorProps } from './workflow-types.js'

let {
  value = $bindable(''),
  mode = $bindable('split'),
  language = 'markdown',
  readOnly = false,
  preview,
  onchange,
  labels,
  phrases,
  expanded = $bindable(false),
  ...frame
}: MarkdownSplitEditorProps = $props()
let text = $derived({
  split: '分栏',
  edit: '编辑',
  preview: '预览',
  characters: '字',
  readOnly: '只读',
  editor: '源文本',
  ...labels,
})
let host: HTMLDivElement
let view = $state.raw<EditorView>()
const highlighting = syntaxHighlighting(
  HighlightStyle.define([
    { tag: [tags.heading, tags.keyword, tags.propertyName], color: 'var(--brand)', fontWeight: '600' },
    { tag: [tags.string, tags.link], color: 'var(--success)' },
    { tag: [tags.comment, tags.meta], color: 'var(--muted-foreground)' },
    { tag: [tags.number, tags.bool], color: 'var(--destructive)' },
    { tag: tags.strong, fontWeight: 'bold' },
    { tag: tags.emphasis, fontStyle: 'italic' },
  ]),
)

const modes = ['split', 'edit', 'preview'] as const
let extensions = $derived([
  editorBase(readOnly, phrases),
  EditorView.lineWrapping,
  highlighting,
  EditorView.contentAttributes.of({ 'aria-label': text.editor }),
  language === 'text' ? [] : { markdown, javascript, json }[language](),
  history(),
  keymap.of([...searchKeymap, ...defaultKeymap, ...historyKeymap]),
  EditorView.updateListener.of(update => {
    if (!update.docChanged) return
    value = update.state.doc.toString()
    onchange?.(value)
  }),
])

$effect(() => {
  const editor = new EditorView({ parent: host, doc: untrack(() => value), extensions })
  view = editor
  return () => editor.destroy()
})

$effect(() => {
  // 外部换稿不进入撤销栈，也不触发用户输入回调。
  if (view && view.state.doc.toString() !== value) {
    view.setState(EditorState.create({ doc: value, extensions }))
  }
})
</script>

<EditorFrame {...frame} {labels} bind:expanded>
  {#snippet toolbar()}
    {#each modes as option}
      <button type="button" aria-pressed={mode === option} onclick={() => (mode = option)}>{text[option]}</button>
    {/each}
    <span>{readOnly ? `${text.readOnly} · ` : ''}{Array.from(value).length} {text.characters}</span>
  {/snippet}
  <div class="panes" class:split={mode === 'split'}>
    <div class="source" bind:this={host} hidden={mode === 'preview'}></div>
    {#if mode !== 'edit'}
      <div class="preview">
        {#if preview}{@render preview(value)}{:else}<pre>{value}</pre>{/if}
      </div>
    {/if}
  </div>
</EditorFrame>

<style>
.panes {
  flex: 1 1 auto;
  min-height: 0;
  display: grid;
  grid-auto-columns: minmax(0, 1fr);
  grid-auto-rows: minmax(0, 1fr);
}
.split {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.source,
.preview {
  min-height: var(--editor-pane-min, 0);
  max-height: var(--editor-pane-max, none);
  overflow: auto;
}
.source :global(.cm-editor) {
  min-height: 0;
  height: 100%;
}
.source :global(.cm-scroller) {
  overflow: auto;
}
.preview {
  padding: 1rem;
  overflow-wrap: anywhere;
}
pre {
  white-space: pre-wrap;
}
.split .preview {
  border-inline-start: 1px solid var(--border);
}
@container (max-width: 36rem) {
  .split {
    grid-template-columns: minmax(0, 1fr);
  }
  .split .preview {
    border-inline-start: none;
    border-top: 1px solid var(--border);
  }
}
</style>
