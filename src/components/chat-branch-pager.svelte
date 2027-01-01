<script lang="ts">
import Left from '@lucide/svelte/icons/chevron-left'
import Right from '@lucide/svelte/icons/chevron-right'
import { Button } from '../ui/button/index.js'

let { index, count, onchange, 'aria-label': label = '回复分支' }: {
  index: number
  count: number
  onchange: (index: number) => void
  'aria-label'?: string
} = $props()
</script>

{#if count > 1}
  <div role="group" aria-label={label} data-slot="chat-branch-pager" class="inline-flex items-center text-xs text-muted-foreground tabular-nums">
    <Button variant="ghost" size="icon-xs" aria-label="上一分支" disabled={index <= 0} onclick={() => onchange(index - 1)}><Left /></Button>
    <span aria-live="polite">{index + 1}/{count}</span>
    <Button variant="ghost" size="icon-xs" aria-label="下一分支" disabled={index >= count - 1} onclick={() => onchange(index + 1)}><Right /></Button>
  </div>
{/if}
