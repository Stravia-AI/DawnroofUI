<script lang="ts">
import { cn, type WithElementRef } from '../../utils/utils.js'
import type { HTMLAttributes } from 'svelte/elements'

let {
  ref = $bindable(null),
  class: className,
  children,
  ...restProps
}: WithElementRef<HTMLAttributes<HTMLDivElement>> = $props()
</script>

<div
  bind:this={ref}
  data-slot="sheet-header"
  class={cn(
    'flex max-h-[35dvh] min-w-0 shrink-0 flex-col gap-0.5 dawnroof-scroll overflow-auto overscroll-contain p-4 pt-[max(1rem,env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))]',
    className,
  )}
  {...restProps}>
  {@render children?.()}
</div>
