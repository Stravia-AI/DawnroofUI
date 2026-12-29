<script lang="ts">
import MoreHorizontalIcon from '@lucide/svelte/icons/more-horizontal'
import { cn, type WithElementRef, type WithoutChildren } from '../../utils/utils.js'
import type { HTMLAttributes } from 'svelte/elements'

let {
  ref = $bindable(null),
  label,
  class: className,
  ...restProps
}: WithoutChildren<WithElementRef<HTMLAttributes<HTMLSpanElement>>> & { label?: string } = $props()
</script>

<span
  bind:this={ref}
  aria-hidden={label ? undefined : true}
  data-slot="pagination-ellipsis"
  class={cn(
    "size-8 [&_svg:not([class*='size-'])]:size-4 flex items-center justify-center",
    className,
  )}
  {...restProps}>
  <MoreHorizontalIcon aria-hidden="true" />
  {#if label}<span class="sr-only">{label}</span>{/if}
</span>
