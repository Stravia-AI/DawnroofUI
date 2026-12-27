<script lang="ts">
import Eye from '@lucide/svelte/icons/eye'
import EyeOff from '@lucide/svelte/icons/eye-off'
import * as InputGroup from '../ui/input-group/index.js'

let { revealed = $bindable(false), showLabel = 'Show secret', hideLabel = 'Hide secret', controls, disabled }: {
  revealed: boolean
  showLabel?: string
  hideLabel?: string
  controls?: string | null
  disabled?: boolean | null
} = $props()
</script>

<InputGroup.Button type="button" size="icon-sm" disabled={!!disabled}
  aria-label={revealed ? hideLabel : showLabel} aria-pressed={revealed} aria-controls={controls}
  onclick={() => (revealed = !revealed)}>
  {#if revealed}<EyeOff />{:else}<Eye />{/if}
</InputGroup.Button>
