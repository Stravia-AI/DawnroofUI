<script lang="ts" generics="T extends RowData">
import type { ResourceFilterGroup, ResourceTableLabels } from '../utils/resource-types.js'
import type { RowData } from '@tanstack/svelte-table'
import type { Snippet } from 'svelte'
import SearchIcon from '@lucide/svelte/icons/search'
import SlidersHorizontalIcon from '@lucide/svelte/icons/sliders-horizontal'
import XIcon from '@lucide/svelte/icons/x'
import { cn } from '../utils/utils.js'
import ResourceTableActions from './resource-table-actions.svelte'
import SearchCombobox from './search-combobox.svelte'
import { consumeCompositionKey } from '../utils/composition-key.js'
import { Button } from '../ui/button/index.js'
import type { DataTableController } from '../ui/data-table/index.js'
import * as InputGroup from '../ui/input-group/index.js'
import * as Popover from '../ui/popover/index.js'
import * as Sheet from '../ui/sheet/index.js'
import * as ToggleGroup from '../ui/toggle-group/index.js'

let {
  query = $bindable(''),
  filters = $bindable({}),
  groups = [],
  labels = {},
  count,
  actions,
  table,
  columns,
  extraFilter,
  resetExtraFilter,
  unifiedView = false,
}: {
  query?: string
  filters?: Record<string, string[]>
  groups?: readonly ResourceFilterGroup[]
  labels?: ResourceTableLabels & {
    search?: string; clearSearch?: string; filter?: string; reset?: string; close?: string
    viewResults?: (count?: number) => string; selectedCount?: (count: number) => string
    empty?: string
  }
  count?: number
  extraFilter?: Snippet
  resetExtraFilter?: () => void
  actions?: Snippet
  table?: DataTableController<T>
  columns?: 'table' | 'grid' | 'compact'
  unifiedView?: boolean
} = $props()
const label = $derived(labels.search ?? 'Search')
const id = $props.id()
let width = $state(0)
let input = $state<HTMLInputElement | null>(null)
let open = $state(false)
let composing = false
const narrow = $derived(width > 0 && width < 600)
const Root = $derived(narrow ? Sheet.Root : Popover.Root)
const Trigger = $derived(narrow ? Sheet.Trigger : Popover.Trigger)
const selected = $derived(groups.reduce((n, group) => n + valuesFor(group.id).length, 0))

function valuesFor(id: string): string[] {
  return Object.hasOwn(filters, id) && Array.isArray(filters[id]) ? filters[id] : []
}

function setGroup(id: string, values: string[]) {
  filters = { ...filters, [id]: values }
}

function inputKeydown(event: KeyboardEvent) {
  if (consumeCompositionKey(event, composing)) return
  if (
    event.key !== 'Escape' ||
    open ||
    event.defaultPrevented ||
    event.altKey ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey
  )
    return
  event.stopPropagation()
  event.preventDefault()
  if (query) query = ''
  else input?.blur()
}

function focusShortcut(event: KeyboardEvent) {
  if (
    event.defaultPrevented ||
    event.altKey ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.isComposing ||
    event.keyCode === 229 ||
    open
  )
    return
  if (event.key !== '/' || !input?.getClientRects().length || !(event.target instanceof Element)) return
  if (
    event.target.closest(
      'input,textarea,select,canvas,[contenteditable]:not([contenteditable=false]),[data-no-shortcut],[role=textbox],[role=combobox],[role=dialog],[role=alertdialog],[role=menu]',
    )
  )
    return
  event.preventDefault()
  input.focus()
}

</script>

<svelte:window onkeydown={focusShortcut} />

{#snippet panel()}
  <div class="flex flex-wrap items-center gap-2 border-b px-4 py-2.5">
    {#if narrow}<Sheet.Title>{labels.filter ?? 'Filters'}</Sheet.Title>{:else}<h2
        class="font-structural text-sm font-semibold">
        {labels.filter ?? 'Filters'}
      </h2>{/if}
    <div class="ms-auto flex items-center gap-2">
      {#if narrow && table}
        <ResourceTableActions controller={table} {labels} {columns} unified={unifiedView} />
      {/if}
      <Button size="icon" variant="ghost" aria-label={labels.close ?? 'Close'} onclick={() => (open = false)}>
        <XIcon />
      </Button>
    </div>
  </div>
  <div class="flex min-h-0 flex-col gap-4 overflow-y-auto overscroll-contain p-4">
    {@render extraFilter?.()}
    {#each groups as group (group.id)}
      {@const values = valuesFor(group.id)}
      <div class="flex min-w-0 flex-col gap-1.5">
        <h3 class="text-xs font-medium">{group.label}</h3>
        {#if group.searchable}
          <SearchCombobox
            id={id + '-' + group.id}
            multiple
            aria-label={group.label}
            placeholder={group.label}
            labels={{ search: label, empty: labels.empty }}
            formatSelectedCount={labels.selectedCount}
            options={group.options}
            bind:values={() => values, (next) => setGroup(group.id, next)} />
        {:else}
          <ToggleGroup.Root type="multiple" variant="filter" size="chip" spacing={2} rovingFocus={false}
            class="max-w-full flex-wrap" aria-label={group.label}
            bind:value={() => values, (next: string[]) => setGroup(group.id, next)}>
            {#each group.options as option (option.value)}
              <ToggleGroup.Item value={option.value} disabled={option.disabled} class={narrow ? 'min-h-10' : 'min-h-7'}>
                {option.label}
                {#if option.count !== undefined}<span class="font-technical tabular-nums">{option.count}</span>{/if}
              </ToggleGroup.Item>
            {/each}
          </ToggleGroup.Root>
        {/if}
      </div>
    {/each}
  </div>
  <div
    class="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
    <Button
      variant="ghost"
      disabled={!selected && !resetExtraFilter}
      onclick={() => {
        filters = {}
        resetExtraFilter?.()
      }}>
      {labels.reset ?? 'Reset'}
    </Button>
    <Button onclick={() => (open = false)}>{labels.viewResults?.(count) ?? (count == null ? 'Show results' : `Show results (${count})`)}</Button>
  </div>
{/snippet}

<div
  bind:clientWidth={width}
  class="flex min-w-0 flex-wrap items-center gap-2">
  <div
    class={cn(
      'flex min-w-0 flex-[1_1_min(100%,14rem)] items-center gap-2 @3xl/route-page:max-w-[26rem]',
      narrow && 'basis-44',
    )}>
      <InputGroup.Root
        aria-label={label}
        class={cn('@container/search', narrow ? 'h-9' : 'h-8')}>
        <InputGroup.Input
          class="text-sm"
          bind:ref={input}
          value={query}
          aria-label={label}
          aria-keyshortcuts="/"
          placeholder={label}
          autocomplete="off"
          onkeydown={inputKeydown}
          onblur={() => (composing = false)}
          oncompositionstart={() => (composing = true)}
          oncompositionend={() => {
            composing = false
            if (input) query = input.value
          }}
          oninput={(event: Event) => {
            if (input && !composing && !(event instanceof InputEvent && event.isComposing))
              query = input.value
          }} />
        <InputGroup.Addon><SearchIcon /></InputGroup.Addon>
        {#if query}
          <InputGroup.Addon align="inline-end">
            <InputGroup.Button
              size="icon-sm"
              aria-label={labels.clearSearch ?? 'Clear search'}
              onclick={() => {
                query = ''
                input?.focus()
              }}>
              <XIcon />
            </InputGroup.Button>
          </InputGroup.Addon>
        {:else if !narrow}
          <InputGroup.Addon align="inline-end" class="hidden @3xs/search:flex">
            <kbd class="rounded-sm border bg-muted px-1.5 text-xs">/</kbd>
          </InputGroup.Addon>
        {/if}
      </InputGroup.Root>
    {#if extraFilter || groups.length || (narrow && table)}
      <Root bind:open>
        <Trigger>
          {#snippet child({ props })}
            <Button
              {...props}
              aria-label={labels.filter ?? 'Filters'}
              variant="outline"
              class={cn('px-2', narrow ? 'h-9 min-w-9' : 'h-8')}
              data-selected={selected > 0}>
              <SlidersHorizontalIcon />
              {#if !narrow}{labels.filter ?? 'Filters'}{/if}
              {#if selected}<span class="rounded-sm bg-primary px-1 text-xs text-primary-foreground tabular-nums">
                  {selected}
                </span>{/if}
            </Button>
          {/snippet}
        </Trigger>
        {#if narrow}
          <Sheet.Content
            side="bottom"
            aria-describedby={undefined}
            class="max-h-[85svh] rounded-t-xl"
            showCloseButton={false}>
            {@render panel()}
          </Sheet.Content>
        {:else}
          <Popover.Content
            align="start"
            aria-label={labels.filter ?? 'Filters'}
            class="max-h-[min(85svh,var(--bits-popover-content-available-height))] w-[23rem] gap-0 rounded-xl p-0 shadow-popover"
            sideOffset={8}
            collisionPadding={12}>
            {@render panel()}
          </Popover.Content>
        {/if}
      </Root>
    {/if}
  </div>
  {#if table && !narrow}
    <ResourceTableActions controller={table} {labels} {columns} unified={unifiedView} children={actions} />
  {:else}
    {@render actions?.()}
  {/if}
  {#if count !== undefined}<span class="ms-auto text-xs text-muted-foreground tabular-nums">{count}</span>{/if}
  {#if selected}
    <div class="flex w-full flex-wrap gap-1.5">
      {#each groups as group (group.id)}
        {#each valuesFor(group.id) as value}
          {@const option = group.options.find(item => item.value === value)}
          <Button size="xs" variant="outline" class="h-auto max-w-full whitespace-normal wrap-anywhere"
            onclick={() => setGroup(group.id, valuesFor(group.id).filter(v => v !== value))}>
            {group.label}: {option?.label ?? value}<XIcon data-icon="inline-end" />
          </Button>
        {/each}
      {/each}
    </div>
  {/if}
</div>
