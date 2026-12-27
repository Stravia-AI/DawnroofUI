<script lang="ts">
import { Dialog as DialogPrimitive } from 'bits-ui'
import { Button } from '../button/index.js'
import { cn, type WithElementRef } from '../../utils/utils.js'
import type { HTMLAttributes } from 'svelte/elements'

let {
  closeLabel = 'Close',
  ref = $bindable(null),
  class: className,
  children,
  showCloseButton = false,
  ...restProps
}: WithElementRef<HTMLAttributes<HTMLDivElement>> & { closeLabel?: string; showCloseButton?: boolean } = $props()
</script>

<div
  bind:this={ref}
  data-slot="dialog-footer"
  class={cn(
    '-mx-4 -mb-4 rounded-b-xl border-t bg-muted/50 p-4 flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:justify-end [&>button]:h-auto [&>button]:min-h-8 [&>button]:max-w-full [&>button]:whitespace-normal',
    className,
  )}
  {...restProps}>
  {@render children?.()}
  {#if showCloseButton}
    <DialogPrimitive.Close>
      {#snippet child({ props })}
        <Button variant="outline" {...props}>{closeLabel}</Button>
      {/snippet}
    </DialogPrimitive.Close>
  {/if}
</div>
