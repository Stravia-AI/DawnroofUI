<script lang="ts">
import type { Snippet } from 'svelte'
import * as Dialog from '../ui/alert-dialog/index.js'
import { Textarea } from '../ui/textarea/index.js'

let {
  open = $bindable(false), trigger, title, description, note = false, busy = false,
  disabled = false, destructive = false, labels = {}, onConfirm,
}: {
  open?: boolean
  trigger?: Snippet
  title: string
  description: string
  note?: boolean
  busy?: boolean
  disabled?: boolean
  destructive?: boolean
  labels?: { cancel?: string; confirm?: string; note?: string; error?: string }
  onConfirm: (note?: string) => void | Promise<void>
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
    await onConfirm(note ? value.trim() || undefined : undefined)
    open = false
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
    {#if note}
      <label>{labels.note ?? 'Note'}<Textarea disabled={pending} bind:value maxlength={500} /></label>
    {/if}
    {#if failed}<p role="alert" class="text-destructive">{labels.error ?? 'Action failed. Try again.'}</p>{/if}
    <Dialog.Footer>
      <Dialog.Cancel>{labels.cancel ?? 'Cancel'}</Dialog.Cancel>
      <Dialog.Action {disabled} variant={destructive ? 'destructive' : 'default'} onclick={confirm}>
        {labels.confirm ?? 'Confirm'}
      </Dialog.Action>
    </Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>
