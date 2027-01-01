<script lang="ts">
import { Button } from '../ui/button/index.js'
import { copyText } from '../utils/clipboard.js'

interface Props {
  inline?: boolean
  text: string
  copyLabel?: string
  copiedLabel?: string
  copyErrorLabel?: string
  onCopied?: () => void
  onCopyError?: (error: unknown) => void
}

let {
  inline = false, text, copyLabel = 'Copy', copiedLabel = 'Copied', copyErrorLabel = 'Copy failed', onCopied, onCopyError,
}: Props = $props()
let feedback = $derived(text ? copyLabel : '')
let pending = $state(false)

async function copy(trigger: HTMLElement) {
  const source = text
  pending = true
  try {
    await copyText(source, trigger)
  } catch (error) {
    if (source === text) feedback = copyErrorLabel
    onCopyError?.(error)
    return
  } finally {
    pending = false
  }
  if (source === text) feedback = copiedLabel
  onCopied?.()
}
</script>

<Button type="button" size={inline ? 'xs' : 'sm'} variant={inline ? 'secondary' : 'outline'} disabled={pending || !text}
  onclick={(event) => copy(event.currentTarget)}>
  <span class="grid place-items-center *:col-start-1 *:row-start-1">
    {#if inline}
      <span aria-hidden="true" class="invisible">{copyLabel}</span>
      <span aria-hidden="true" class="invisible">{copiedLabel}</span>
      <span aria-hidden="true" class="invisible">{copyErrorLabel}</span>
    {/if}
    <span aria-live="polite">{feedback || copyLabel}</span>
  </span>
</Button>
