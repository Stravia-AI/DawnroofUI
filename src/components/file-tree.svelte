<script lang="ts">
import { SvelteMap } from 'svelte/reactivity'
import ChevronRight from '@lucide/svelte/icons/chevron-right'
import Folder from '@lucide/svelte/icons/folder'
import FolderOpen from '@lucide/svelte/icons/folder-open'
import File from '@lucide/svelte/icons/file'
import FileText from '@lucide/svelte/icons/file-text'
import FileType from '@lucide/svelte/icons/file-type'
import FileCode from '@lucide/svelte/icons/file-code'
import FileBraces from '@lucide/svelte/icons/file-braces'
import Terminal from '@lucide/svelte/icons/terminal'
import Code from '@lucide/svelte/icons/code-xml'
import Lock from '@lucide/svelte/icons/lock'
import Pin from '@lucide/svelte/icons/pin'
import Search from '@lucide/svelte/icons/search'
import type { FileTreeProps } from './workflow-types.js'
import { buildTree, fileIcon, treeKey, visibleRows, type FileTreeRow } from '../internal/file-tree-model.js'

let {
  items,
  selected = $bindable(),
  onselect,
  filter = $bindable(''),
  onfilterchange,
  showFilter = 'auto',
  defaultExpanded = true,
  header,
  footer,
  actions,
  ariaLabel = '文件',
  labels,
}: FileTreeProps = $props()
const icons = {
  markdown: FileType,
  code: Code,
  python: FileCode,
  shell: Terminal,
  json: FileBraces,
  text: FileText,
  file: File,
}
const rowKey = (row: FileTreeRow) => `${row.kind}:${row.path}`
const normal = new SvelteMap<string, boolean>()
let text = $derived({ filterPlaceholder: '筛选文件', empty: '暂无文件', dirty: '未保存', pinned: '置顶', ...labels })
let query = $derived(filter.trim())
let tree = $derived(buildTree(items, query))
// 筛选期间使用独立的临时展开状态，清空后恢复原树。
let overrides = $derived(query ? new SvelteMap<string, boolean>() : normal)
let rows = $derived(visibleRows(tree, query ? true : defaultExpanded, overrides))
let container: HTMLDivElement
let focused = $state<string>()
let tabStop = $derived(
  rows.find(row => rowKey(row) === focused) ??
    rows.find(row => row.kind === 'file' && row.path === selected) ??
    rows[0],
)

function activate(row: FileTreeRow) {
  if (row.kind === 'folder') {
    overrides.set(row.path, !row.expanded)
  } else {
    selected = row.path
    onselect?.(row.path)
  }
}

function navigate(event: KeyboardEvent, index: number) {
  if (event.target !== event.currentTarget || event.isComposing || event.altKey || event.ctrlKey || event.metaKey)
    return
  const result = treeKey(rows, index, event.key)
  if (result === undefined) return
  event.preventDefault()
  if (typeof result === 'number') (container.children[result] as HTMLElement)?.focus()
  else activate(rows[index])
}
</script>

<div class="file-tree">
  {@render header?.()}
  {#if showFilter === true || (showFilter === 'auto' && items.length >= 8)}
    <label class="filter">
      <Search size={15} aria-hidden="true" />
      <input
        type="search"
        aria-label={text.filterPlaceholder}
        placeholder={text.filterPlaceholder}
        value={filter}
        oninput={event => {
          filter = event.currentTarget.value
          onfilterchange?.(filter)
        }}
      />
    </label>
  {/if}
  <div class="tree" role="tree" aria-label={ariaLabel} bind:this={container}>
    {#each rows as row, index (rowKey(row))}
      {@const item = row.kind === 'file' ? row.item : undefined}
      <div
        class="row"
        role="treeitem"
        aria-level={row.level}
        aria-expanded={row.kind === 'folder' ? row.expanded : undefined}
        aria-selected={item ? selected === row.path : undefined}
        aria-label={item
          ? [row.path, item.pinned && text.pinned, item.dirty && text.dirty, item.badge].filter(Boolean).join(' · ')
          : undefined}
        tabindex={row === tabStop ? 0 : -1}
        title={item?.title ?? row.path}
        style:--depth={row.level - 1}
        onfocus={() => (focused = rowKey(row))}
        onkeydown={event => navigate(event, index)}
        onclick={event => {
          if ((event.target as Element).closest('[data-tree-actions]')) return
          event.currentTarget.focus()
          activate(row)
        }}
      >
        {#if row.kind === 'folder'}
          {@const FolderIcon = row.expanded ? FolderOpen : Folder}
          <ChevronRight size={13} aria-hidden="true" class="arrow" />
          <FolderIcon size={16} aria-hidden="true" />
          <span class="name">{row.name}</span>
          <span class="count">{row.count}</span>
        {:else if item}
          {@const Icon = icons[item.icon ?? fileIcon(row.name)]}
          <span class="pin" title={item.pinned ? text.pinned : undefined}>
            {#if item.pinned}<Pin size={12} aria-hidden="true" />{/if}
          </span>
          <Icon size={16} aria-hidden="true" />
          <span class="name">{row.name}</span>
          {#if item.readonly}<Lock size={12} aria-hidden="true" />{/if}
          {#if item.badge}<span class="badge" data-tone={item.badgeTone}>{item.badge}</span>{/if}
          {#if item.dirty}<span class="dirty" title={text.dirty}></span>{/if}
          {#if actions}<span data-tree-actions>{@render actions(item)}</span>{/if}
        {/if}
      </div>
    {/each}
  </div>
  {#if !rows.length}<p role="status">{text.empty}</p>{/if}
  {@render footer?.()}
</div>

<style>
.file-tree {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 0;
  min-height: 0;
  max-height: 100%;
  font-size: 0.8125rem;
  color: var(--foreground);
}
.tree {
  min-height: 0;
  overflow: auto;
}
.filter,
.row {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  min-width: 0;
  border-radius: var(--radius);
}
.filter {
  padding: 0.375rem 0.5rem;
  border: 1px solid var(--border);
  color: var(--muted-foreground);
}
input {
  flex: 1;
  min-width: 0;
  outline: none;
  color: var(--foreground);
  background: transparent;
}
.filter:focus-within,
.row:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: -2px;
}
.row {
  position: relative;
  min-height: 2rem;
  padding-inline: min(calc(0.375rem + var(--depth) * 0.875rem), 35%) 0.5rem;
  cursor: pointer;
  overflow: hidden;
}
.row:hover,
.row:focus-within {
  background: var(--muted);
}
.row[aria-selected='true'] {
  background: var(--brand-soft);
  color: var(--brand);
  font-weight: 600;
}
.row[aria-selected='true']::before {
  content: '';
  position: absolute;
  inset: 0.375rem auto 0.375rem 0;
  width: 0.1875rem;
  border-radius: var(--radius);
  background: var(--brand);
}
.row > :global(svg),
.pin,
.count,
p {
  color: var(--muted-foreground);
  flex: none;
}
.row[aria-expanded='true'] :global(.arrow) {
  transform: rotate(90deg);
}
.row[aria-selected='true'] > :global(svg),
.pin {
  color: var(--brand);
}
.pin {
  width: 13px;
}
.count,
.badge {
  font-size: 0.6875rem;
  font-variant-numeric: tabular-nums;
}
.name,
.badge {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.name {
  flex: 1;
}
.badge {
  max-width: 30%;
  padding-inline: 0.375rem;
  border-radius: calc(var(--radius) * 0.65);
  background: var(--muted);
  color: var(--muted-foreground);
}
.badge[data-tone='accent'] {
  background: var(--brand-soft);
  color: var(--brand);
}
.badge[data-tone='warning'] {
  background: var(--warning-soft);
  color: var(--warning);
}
.dirty {
  flex: none;
  width: 0.4375rem;
  height: 0.4375rem;
  border-radius: 50%;
  background: var(--warning);
}
[data-tree-actions] {
  display: none;
}
.row:is(:hover, :focus-within) [data-tree-actions] {
  display: inline-flex;
  align-items: center;
}
p {
  padding: 0.75rem;
  text-align: center;
}
</style>
