<script lang="ts">
import ClipboardCopy from '@lucide/svelte/icons/clipboard-copy'
import Check from '@lucide/svelte/icons/check'
import { onDestroy } from 'svelte'
import { copyText } from '../utils/clipboard.js'
import { cn } from '../utils/utils.js'
import { Button } from '../ui/button/index.js'
import * as Tooltip from '../ui/tooltip/index.js'

let { value, display = value, copyable = false, wrap = false, class: className,
  copyLabel = 'Copy full value', copiedLabel = 'Copied', onCopied, onCopyError }: {
  value: string
  display?: string
  copyable?: boolean
  wrap?: boolean
  class?: string
  copyLabel?: string
  copiedLabel?: string
  onCopied?: () => void
  onCopyError?: (err: unknown) => void
} = $props()

let copiedValue = $state<string>()
const copied = $derived(copiedValue === value)
let timer: ReturnType<typeof setTimeout> | undefined
let disposed = false
onDestroy(() => {
  disposed = true
  clearTimeout(timer)
})

async function copy(trigger: HTMLElement) {
  const text = value
  try {
    await copyText(text, trigger)
  } catch (error) {
    if (!disposed) onCopyError?.(error)
    return
  }
  if (disposed) return
  copiedValue = text
  clearTimeout(timer)
  timer = setTimeout(() => (copiedValue = undefined), 1200)
  onCopied?.()
}

const classes = $derived(cn('min-w-0 font-technical text-left text-xs leading-5 tabular-nums transition-colors',
  wrap ? 'break-all' : 'truncate', className, copied && 'rounded-sm bg-brand-soft text-brand'))
</script>

<span class={cn('flex min-w-0 gap-1', wrap ? 'items-start' : 'items-center')}>
  {#if wrap}
    <span class={classes}>{display}</span>
  {:else}
    <Tooltip.Root>
      <Tooltip.Trigger type="button" class={classes}>{display}</Tooltip.Trigger>
      <Tooltip.Content class="max-w-[min(32rem,calc(100vw-2rem))] break-all font-mono text-xs shadow-popover">{value}</Tooltip.Content>
    </Tooltip.Root>
  {/if}
  {#if copyable}
    <Button type="button" size="icon-sm" variant="ghost" onclick={(event) => copy(event.currentTarget)}
      aria-label={copied ? copiedLabel : copyLabel}>
      {#if copied}<Check class="text-brand" />{:else}<ClipboardCopy />{/if}
    </Button>
    <span role="status" class="sr-only">{copied ? copiedLabel : ''}</span>
  {/if}
</span>
