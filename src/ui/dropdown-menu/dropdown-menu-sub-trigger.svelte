<script lang="ts">
import { DropdownMenu as DropdownMenuPrimitive } from 'bits-ui'
import ChevronRightIcon from '@lucide/svelte/icons/chevron-right'
import { cn } from '../../utils/utils.js'

let {
  ref = $bindable(null),
  class: className,
  inset,
  children,
  ...restProps
}: DropdownMenuPrimitive.SubTriggerProps & { inset?: boolean } = $props()
</script>

<DropdownMenuPrimitive.SubTrigger
  bind:ref
  data-slot="dropdown-menu-sub-trigger"
  data-inset={inset || undefined}
  class={cn(
    "gap-1.5 rounded-[7px] px-1.5 py-[7px] text-sm data-highlighted:bg-brand-soft data-highlighted:text-foreground data-inset:pl-8 data-open:bg-brand-soft data-open:text-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg:not([class*='size-'])]:size-4 flex cursor-default items-center outline-hidden select-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
    className,
  )}
  {...restProps}>
  {@render children?.()}
  <ChevronRightIcon class="ml-auto" />
</DropdownMenuPrimitive.SubTrigger>
