<script lang="ts">
import ChevronDownIcon from '@lucide/svelte/icons/chevron-down'
import PlusIcon from '@lucide/svelte/icons/plus'
import XIcon from '@lucide/svelte/icons/x'
import type { ComponentProps } from 'svelte'
import * as Command from '../ui/command/index.js'
import * as InputGroup from '../ui/input-group/index.js'
import * as Popover from '../ui/popover/index.js'
import { selectChevronClass, selectTriggerClass } from '../ui/select/select-trigger.svelte'
import { consumeCompositionKey } from '../utils/composition-key.js'
import { canCreate, filterAndGroupOptions, formatMultiSummary, type SearchComboboxOption } from '../utils/search-combobox.js'
import { cn, inputValue } from '../utils/utils.js'

interface Props {
  id?: string
  options: readonly SearchComboboxOption[]
  value?: string
  values?: string[]
  multiple?: boolean
  freeText?: boolean
  clearable?: boolean
  disabled?: boolean
  size?: 'sm' | 'default'
  class?: string
  placeholder?: string
  'aria-label'?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean | 'true' | 'false'
  locale?: string
  labels?: {
    placeholder?: string
    search?: string
    clear?: string
    empty?: string
    add?: (query: string) => string
  }
  formatSelectedCount?: (n: number) => string
  onOpenChange?: (open: boolean) => void
  onCreate?: (query: string) => void
  portalProps?: ComponentProps<typeof Popover.Content>['portalProps']
}

const uid = $props.id()
let {
  id = uid, options, value = $bindable(''), values = $bindable<string[]>([]), multiple = false, freeText = false,
  clearable = false, disabled = false, size = 'default', class: className, locale, labels = {}, placeholder,
  'aria-label': ariaLabel, 'aria-describedby': describedBy, 'aria-invalid': invalid,
  formatSelectedCount, onOpenChange, onCreate, portalProps,
}: Props = $props()

let open = $state(false)
let query = $state('')
let highlighted = $state('')
let input = $state<HTMLInputElement | null>(null)
let anchor = $state<HTMLDivElement | null>(null)
let list = $state<HTMLDivElement | null>(null)
let api = $state<ComponentProps<typeof Command.Root>['api']>(null)
let composing = false

const editable = $derived(freeText && !multiple)
const hint = $derived(placeholder ?? labels.placeholder ?? 'Select…')
const search = $derived(labels.search ?? 'Search…')
const summary = $derived(multiple
  ? formatMultiSummary(values, options, hint, formatSelectedCount)
  : options.find((option) => option.value === value)?.label ?? (value || hint))
const term = $derived((editable ? value : query).trim())
const groups = $derived(filterAndGroupOptions(options, term, locale))
const showCreate = $derived(onCreate && canCreate(options, term, locale))
const listId = $derived(`${id}-options`)

function setOpen(next: boolean) {
  const opening = next && !disabled
  if (opening === open) return
  open = opening
  onOpenChange?.(open)
  if (open && clearable && !multiple && !editable) {
    // 清空项排在最前，但直接按 Enter 应保留当前选择。
    const initial = options.find(option => !option.disabled && option.value === value)
      ?? options.find(option => !option.disabled)
    highlighted = initial ? `option:${initial.value}` : value ? 'clear' : ''
  }
  if (!open) {
    query = ''
    highlighted = ''
    composing = false
  }
}

$effect(() => {
  if (disabled && open) setOpen(false)
})

function choose(option: SearchComboboxOption) {
  if (disabled || option.disabled) return
  if (multiple) {
    values = values.includes(option.value) ? values.filter((v) => v !== option.value) : [...values, option.value]
    return
  }
  value = option.value
  setOpen(false)
}

function handleKeydown(event: KeyboardEvent) {
  if (consumeCompositionKey(event, composing)) return
  if (event.key === 'Home' || event.key === 'End') {
    event.stopPropagation()
    return
  }
  if (event.key === 'Escape' && open) {
    event.preventDefault()
    event.stopPropagation()
    setOpen(false)
    return
  }
  // 自由输入框位于 Command 外，复用它的可选项顺序和高亮，不另维护索引。
  if (!editable) return
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    if (open) api?.updateSelectedByItem(event.key === 'ArrowDown' ? 1 : -1)
    else setOpen(true)
  } else if (event.key === 'Enter' && open) {
    event.preventDefault()
    event.stopPropagation()
    const item = api?.getValidItems().find((el) => el.hasAttribute('data-selected'))
    if (item) item.click()
    else setOpen(false)
  }
}

const inputEvents = {
  oncompositionstart: () => (composing = true),
  oncompositionend: () => (composing = false),
  onkeydown: handleKeydown,
}

let fade = $state(false)
function updateFade() {
  fade = !!list && list.scrollHeight - list.clientHeight - list.scrollTop > 1
}
$effect(() => {
  if (!list || !groups.length) {
    fade = false
    return
  }
  const frame = requestAnimationFrame(updateFade)
  return () => cancelAnimationFrame(frame)
})
</script>

<Popover.Root bind:open={() => open && !disabled, setOpen}>
  {#if editable}
    <InputGroup.Root bind:ref={anchor} class={cn(size === 'sm' && 'h-7', className)}>
      <InputGroup.Input
        {id} bind:ref={input} {value} {disabled} placeholder={hint} autocomplete="off"
        role="combobox" aria-label={ariaLabel} aria-describedby={describedBy} aria-invalid={invalid}
        aria-autocomplete="list" aria-expanded={open && !disabled} aria-controls={open ? listId : undefined}
        aria-activedescendant={open && highlighted ? `${listId}-${encodeURIComponent(highlighted)}` : undefined}
        {...inputEvents}
        onclick={() => setOpen(true)}
        oninput={(event: Event) => { value = inputValue(event); setOpen(true) }}
        onblur={() => setOpen(false)} />
      {#if clearable && value && !disabled}
        <InputGroup.Addon align="inline-end">
          <InputGroup.Button type="button" variant="ghost" size="icon-sm" aria-label={labels.clear ?? 'Clear'}
            onclick={() => { value = ''; input?.focus(); setOpen(false) }}>
            <XIcon />
          </InputGroup.Button>
        </InputGroup.Addon>
      {/if}
    </InputGroup.Root>
  {:else}
    <Popover.Trigger
      {id} type="button" {disabled} data-size={size} data-placeholder={(multiple ? !values.length : !value) || undefined}
      aria-label={ariaLabel} aria-describedby={describedBy} aria-invalid={invalid}
      class={cn(selectTriggerClass, 'w-full', className)}
      onkeydown={(event) => {
        if (consumeCompositionKey(event)) return
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault()
          setOpen(true)
        }
      }}>
      <span class="flex min-w-0 gap-1">
        {#if Array.isArray(summary)}
          {#each summary as label}
            <span class="truncate rounded-full bg-brand-soft px-2 py-0.5 text-xs text-brand">{label}</span>
          {/each}
        {:else}
          <span class="truncate">{summary}</span>
        {/if}
      </span>
      <ChevronDownIcon class={selectChevronClass} />
    </Popover.Trigger>
  {/if}

  <Popover.Content
    customAnchor={editable ? anchor : undefined} portalProps={portalProps ?? { disabled: editable }}
    align="start" collisionPadding={8} class="w-[max(var(--bits-popover-anchor-width),min(16rem,calc(100vw-1rem)))] max-w-[calc(100vw-1rem)] overflow-hidden p-0"
    aria-label={ariaLabel ?? hint} trapFocus={false}
    onOpenAutoFocus={(event) => { event.preventDefault(); if (!editable) input?.focus() }}
    onCloseAutoFocus={(event) => { if (editable) event.preventDefault() }}
    onInteractOutside={(event) => { if (editable && event.target === input) event.preventDefault() }}>
    <Command.Root bind:api bind:value={highlighted} label={search} shouldFilter={false} vimBindings={false}
      class="relative h-auto max-h-(--bits-popover-content-available-height) rounded-[10px]! bg-transparent p-0">
      {#if !editable}
        <Command.Input bind:ref={input} bind:value={query} placeholder={search} aria-controls={listId} {...inputEvents} />
      {/if}
      <Command.List bind:ref={list} id={listId} aria-label={ariaLabel ?? hint} aria-multiselectable={multiple}
        onscroll={updateFade} onmousedown={(event) => event.preventDefault()}>
        {#if clearable && !multiple && !editable && value && !term}
          <Command.Item id={`${listId}-clear`} value="clear" aria-selected={false}
            onSelect={() => { value = ''; setOpen(false) }}>
            <XIcon />{labels.clear ?? 'Clear'}
          </Command.Item>
          {#if groups.length}<Command.Separator forceMount />{/if}
        {/if}
        {#each groups as group, i (group.heading)}
          {#if i > 0}<Command.Separator forceMount />{/if}
          <Command.Group heading={group.heading}>
            {#each group.items as option (option.value)}
              {@const key = `option:${option.value}`}
              {@const checked = multiple ? values.includes(option.value) : option.value === value}
              <Command.Item id={`${listId}-${encodeURIComponent(key)}`} value={key} disabled={option.disabled}
                data-checked={checked} aria-selected={checked}
                onSelect={() => choose(option)}>
                <span class="flex min-w-0 flex-1 flex-col gap-0.5 wrap-anywhere" class:font-technical={option.technical}>
                  {option.label}
                  {#if option.detail}<span class="text-xs text-muted-foreground tabular-nums">{option.detail}</span>{/if}
                </span>
              </Command.Item>
            {/each}
          </Command.Group>
        {/each}
        {#if showCreate}
          <Command.Item id={`${listId}-create`} value="create" aria-selected={false} onSelect={() => { onCreate?.(term); setOpen(false) }}>
            <PlusIcon class="text-brand" />
            <span class="wrap-anywhere text-brand">{labels.add?.(term) ?? `Add "${term}"`}</span>
          </Command.Item>
        {:else if !groups.length}
          <Command.Empty>{labels.empty ?? 'No results'}</Command.Empty>
        {/if}
      </Command.List>
      {#if fade && groups.length}
        <div class="pointer-events-none absolute inset-x-0 bottom-0 h-[18px] bg-linear-to-b from-transparent to-popover"></div>
      {/if}
    </Command.Root>
  </Popover.Content>
</Popover.Root>
