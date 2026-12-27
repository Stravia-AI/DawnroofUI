<script lang="ts">
import type { Snippet } from 'svelte'
import CircleAlertIcon from '@lucide/svelte/icons/circle-alert'
import * as Alert from '../ui/alert/index.js'
import { Button } from '../ui/button/index.js'
import { Spinner } from '../ui/spinner/index.js'

interface Props {
  title?: string
  message: string
  retry?: () => unknown
  retryLabel?: string
  retrying?: boolean
  class?: string
  children?: Snippet
}

let { title, message, retry, retryLabel = 'Retry', retrying = false, class: className, children }: Props = $props()
</script>

<Alert.Root variant="destructive" class={className}>
  <CircleAlertIcon />
  {#if title}<Alert.Title role="heading" aria-level={2}>{title}</Alert.Title>{/if}
  <Alert.Description>
    <p>{message}</p>
    {@render children?.()}
    {#if retry}
      <Button type="button" variant="outline" size="sm" aria-busy={retrying} disabled={retrying} onclick={() => retry?.()}>
        {#if retrying}<Spinner data-icon="inline-start" />{/if}
        {retryLabel}
      </Button>
    {/if}
  </Alert.Description>
</Alert.Root>
