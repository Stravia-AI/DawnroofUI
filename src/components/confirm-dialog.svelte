<script lang="ts">
import type { Snippet } from 'svelte'
import * as Dialog from '../ui/alert-dialog/index.js'
import { Textarea } from '../ui/textarea/index.js'

let {
  open = $bindable(false), trigger, title, description, note = $bindable(false), noteLabel, notePlaceholder, error, busy = false,
  disabled = false, destructive = false, labels = {}, onConfirm,
}: {
  open?: boolean
  trigger?: Snippet
  title: string
  description: string
  note?: boolean | string
  noteLabel?: string
  notePlaceholder?: string
  error?: string
  busy?: boolean
  disabled?: boolean
  destructive?: boolean
  labels?: { cancel?: string; confirm?: string; note?: string; error?: string }
  onConfirm?: (note?: string) => void | Promise<void>
} = $props()

let value = $state('')
let submitting = $state(false)
let failed = $state(false)
const pending = $derived(busy || submitting)

async function confirm() {
  if (pending || disabled) return
  submitting = true
  failed = false
  try {
    const text = typeof note === 'string' ? note : note ? value : ''
    await onConfirm?.(text.trim() || undefined)
    if (!error) open = false
  } catch {
    failed = true
  } finally {
    submitting = false
  }
}
</script>

<Dialog.Root bind:open {pending} onOpenChangeComplete={(next) => {
  if (!next) {
    value = ''
    failed = false
  }
}}>
  {#if trigger}
    <Dialog.Trigger disabled={disabled || pending}>{@render trigger()}</Dialog.Trigger>
  {/if}
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>{title}</Dialog.Title>
      <Dialog.Description class="wrap-anywhere">{description}</Dialog.Description>
    </Dialog.Header>
    {#if note !== false}
      <label class="flex flex-col gap-1.5 text-sm">{noteLabel ?? labels.note ?? 'Note'}
        <Textarea class="dawnroof-scroll" disabled={pending} placeholder={notePlaceholder} maxlength={500}
          bind:value={() => typeof note === 'string' ? note : value, (next) => {
            if (typeof note === 'string') note = next
            else value = next
          }} />
      </label>
    {/if}
    {#if error || failed}<p role="alert" class="text-destructive">{error || labels.error || 'Action failed. Try again.'}</p>{/if}
    <Dialog.Footer>
      <Dialog.Cancel>{labels.cancel ?? 'Cancel'}</Dialog.Cancel>
      <Dialog.Action {disabled} variant={destructive ? 'destructive' : 'default'} onclick={confirm}>
        {labels.confirm ?? 'Confirm'}
      </Dialog.Action>
    </Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>
