<script lang="ts">
import { tick, type Snippet } from 'svelte'
import ArrowUp from '@lucide/svelte/icons/arrow-up'
import Square from '@lucide/svelte/icons/square'
import * as Command from '../ui/command/index.js'
import type { CommandRootApi } from '../ui/command/command.svelte'
import * as Popover from '../ui/popover/index.js'
import { Textarea } from '../ui/input-group/index.js'
import { Button } from '../ui/button/index.js'
import { consumeCompositionKey } from '../utils/composition-key.js'
import { suggestionAt, type ChatSuggestion } from '../internal/chat.js'

let {
  variant = 'floating', state: mode = 'idle', value = $bindable(''), placeholder = '输入消息',
  ref: input = $bindable(null), inputClass, sendDisabled = false, sendAction,
  items = [], onsubmit, onstop, onselect, onpaste, ondrop, header, attachments, toolbarStart, toolbarEnd, suggestions, footer,
}: {
  variant?: 'floating' | 'embedded' | 'hero'
  state?: 'idle' | 'streaming' | 'disabled' | 'readonly'
  value?: string
  ref?: HTMLTextAreaElement | null
  inputClass?: string
  sendDisabled?: boolean
  sendAction?: Snippet<[{ disabled: boolean; send: () => void }]>
  placeholder?: string
  items?: readonly ChatSuggestion[]
  onsubmit: (text: string) => void
  onstop?: () => void
  onselect?: (item: ChatSuggestion) => void
  onpaste?: (event: ClipboardEvent) => void
  ondrop?: (event: DragEvent) => void
  header?: Snippet
  attachments?: Snippet
  toolbarStart?: Snippet
  toolbarEnd?: Snippet
  suggestions?: Snippet<[{ trigger: '@' | '/'; query: string; select: (id: string) => void }]>
  footer?: Snippet
} = $props()

const uid = $props.id()
let container = $state<HTMLDivElement>()
let api = $state<CommandRootApi | null>(null)
let composing = false
let caret = $state<number | null>(null)
const context = $derived(caret == null || mode === 'disabled' || mode === 'readonly' ? null : suggestionAt(value, caret))
const matches = $derived(items.filter(item => context && item.trigger === context.trigger && item.label.toLowerCase().includes(context.query.toLowerCase())))
// Bits UI 将非空 value 当作初始选中项。候选集变化时不能沿用旧面板的 id。
let active = $derived(suggestions ? '' : matches.find(item => !item.disabled)?.id ?? '')
const activeIndex = $derived(matches.findIndex(item => item.id === active))
const open = $derived(!!context && (!!suggestions || matches.length > 0))
const canSend = $derived(mode === 'idle' && !sendDisabled && !!value.trim())

function send() {
  if (canSend) onsubmit(value)
}

function updateCaret() {
  caret = input && input.selectionStart === input.selectionEnd ? input.selectionStart : null
}

async function select(id: string) {
  if (!context) return
  const item = matches.find(option => option.id === id)
  if (item?.disabled || (!item && !suggestions)) return
  const { trigger, start, end } = context
  const text = item?.insertText ?? `${trigger}${item?.label ?? id} `
  value = value.slice(0, start) + text + value.slice(end)
  caret = null
  onselect?.(item ?? { id, trigger, label: id })
  await tick()
  input?.focus()
  input?.setSelectionRange(start + text.length, start + text.length)
}

function dismissSuggestions(event: KeyboardEvent) {
  event.preventDefault()
  event.stopPropagation()
  if (consumeCompositionKey(event, composing)) return
  caret = null
  input?.focus()
}

function keydown(event: KeyboardEvent) {
  if (consumeCompositionKey(event, composing)) return
  const key = event.key
  if (key === 'Escape' && open) return dismissSuggestions(event)
  if (key === 'Escape' && mode === 'streaming' && onstop) {
    event.preventDefault()
    event.stopPropagation()
    onstop()
    return
  }
  if (event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return
  if (open && (key === 'ArrowUp' || key === 'ArrowDown')) {
    event.preventDefault()
    api?.updateSelectedByItem(key === 'ArrowDown' ? 1 : -1)
  } else if (key === 'Enter') {
    event.preventDefault()
    if (open) api?.getValidItems().find(el => el.hasAttribute('data-selected'))?.click()
    else send()
  }
}
</script>

<div bind:this={container} data-slot="chat-composer" data-variant={variant}
  class={['min-w-0 space-y-2 border border-border bg-card focus-within:border-ring',
    variant === 'embedded' ? 'rounded-b-xl border-t-0 px-3.5 py-3' : 'rounded-xl shadow-card',
    variant === 'hero' && 'mx-auto max-w-2xl p-5', variant === 'floating' && 'px-3 pt-3 pb-2']}>
  {@render header?.()}
  {@render attachments?.()}
  <Textarea bind:ref={input} bind:value {placeholder} aria-label={placeholder} rows={1}
    disabled={mode === 'disabled'} readonly={mode === 'readonly'}
    class={['dawnroof-scroll overflow-y-auto py-1 leading-[1.58]',
      variant === 'floating' ? 'max-h-40 min-h-12 px-1' : 'max-h-[min(40dvh,16rem)] min-h-9 px-0', inputClass]}
    aria-autocomplete="list" aria-controls={open ? uid : undefined}
    aria-activedescendant={open && !suggestions && activeIndex >= 0 ? `${uid}-${activeIndex}` : undefined}
    {onpaste} {ondrop} ondragover={ondrop ? e => e.preventDefault() : undefined}
    oninput={updateCaret} onclick={updateCaret} onkeydown={keydown}
    onkeyup={e => { if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) updateCaret() }}
    oncompositionstart={() => composing = true} oncompositionend={() => composing = false} />
  <Popover.Root {open} onOpenChange={next => { if (!next) caret = null }}>
    {#if context && container}
      <Popover.Content customAnchor={container} side="top" align="start" trapFocus={false}
        onmousedown={event => { if (event.button === 0) event.preventDefault() }}
        onEscapeKeydown={dismissSuggestions}
        onOpenAutoFocus={e => e.preventDefault()} onCloseAutoFocus={e => e.preventDefault()}
        class="w-72 max-w-[calc(100vw-2rem)] p-0">
        <Command.Root bind:api bind:value={active} shouldFilter={false} loop>
          <Command.List id={uid} aria-label={context.trigger === '@' ? '提及' : '命令'}>
            {#if suggestions}
              {@render suggestions({ trigger: context.trigger, query: context.query, select })}
            {:else}
              {#each matches as item, i (item.id)}
                <Command.Item id={`${uid}-${i}`} value={item.id} disabled={item.disabled} onSelect={() => select(item.id)}>
                  <span class="text-brand">{item.trigger}</span>{item.label}
                </Command.Item>
              {/each}
            {/if}
          </Command.List>
        </Command.Root>
      </Popover.Content>
    {/if}
  </Popover.Root>
  <div class={['flex items-center gap-2 text-xs', variant === 'floating' && 'pt-2']}>
    {@render toolbarStart?.()}<div class="flex-1"></div>{@render toolbarEnd?.()}
    {#if mode === 'streaming'}
      <Button size="icon" class="rounded-full" aria-label="停止" onclick={onstop} disabled={!onstop}><Square class="size-3 fill-current" /></Button>
    {:else if sendAction}
      {@render sendAction({ disabled: !canSend, send })}
    {:else}
      <Button size="icon" class="rounded-full" aria-label="发送" disabled={!canSend} onclick={send}><ArrowUp /></Button>
    {/if}
  </div>
  {@render footer?.()}
</div>
