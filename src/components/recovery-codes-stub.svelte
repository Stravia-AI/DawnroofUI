<script lang="ts">
import CopyAction from '../internal/copy-action.svelte'
import { Badge } from '../ui/badge/index.js'
import { Button } from '../ui/button/index.js'

interface Props {
  codes: readonly string[]
  confirmed?: boolean
  title?: string
  copyLabel?: string
  copiedLabel?: string
  copyErrorLabel?: string
  confirmLabel?: string
  savedLabel?: string
  onCopied?: () => void
  onCopyError?: (error: unknown) => void
  onConfirm?: () => void
}

let {
  codes, confirmed = $bindable(false), title = 'Recovery codes', copyLabel = 'Copy all',
  copiedLabel, copyErrorLabel, confirmLabel = 'I saved my codes', savedLabel = 'Saved',
  onCopied, onCopyError, onConfirm,
}: Props = $props()

const singleColumn = $derived(codes.some(code => code.length > 14))
</script>

<div class="stub min-w-0 rounded-xl border bg-card p-4 shadow-card">
  <div class="flex flex-wrap items-center justify-between gap-2 pb-3">
    <h2 class="text-sm font-semibold">{title}</h2>
    {#if confirmed}
      <Badge variant="outline" class="rotate-[-4deg] border-brand/60 text-brand">{savedLabel}</Badge>
    {/if}
  </div>
  <div aria-hidden="true" class="mx-[-1rem] flex items-center gap-1 px-2 font-mono text-xs text-brand-mist">
    +<div class="grow border-t border-dashed"></div>+
  </div>
  <ol class="grid {singleColumn ? 'grid-cols-1' : 'grid-cols-2'} gap-x-4 gap-y-2 py-4 font-mono text-sm tabular-nums" dir="ltr">
    {#each codes as code, i (i)}
      <li class="flex min-w-0 items-baseline gap-2.5">
        <span class="w-5 shrink-0 text-xs text-muted-foreground whitespace-nowrap tabular-nums select-none" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
        <code class="min-w-0 {singleColumn ? 'overflow-x-auto whitespace-nowrap' : 'wrap-anywhere'}">{code}</code>
      </li>
    {/each}
  </ol>
  <div class="flex flex-wrap items-center justify-between gap-2">
    <CopyAction text={codes.join('\n')} {copyLabel} {copiedLabel} {copyErrorLabel} {onCopied} {onCopyError} />
    {#if !confirmed}
      <Button type="button" size="sm" disabled={!codes.length} onclick={() => {
        confirmed = true
        onConfirm?.()
      }}>{confirmLabel}</Button>
    {/if}
  </div>
</div>

<style>
.stub { mask: radial-gradient(circle at top, transparent 7px, black 8px); }
</style>
