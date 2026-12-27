<script lang="ts">
import { Button } from '../ui/button/index.js'
import { copyText } from '../utils/clipboard.js'

interface Props {
  text: string
  copyLabel: string
  copiedLabel?: string
  copyErrorLabel?: string
  onCopied?: () => void
  onCopyError?: (error: unknown) => void
}

let {
  text, copyLabel, copiedLabel = 'Copied', copyErrorLabel = 'Copy failed', onCopied, onCopyError,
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

<Button type="button" size="sm" variant="outline" disabled={pending || !text}
  onclick={(event) => copy(event.currentTarget)}>
  <span aria-live="polite">{feedback || copyLabel}</span>
</Button>
