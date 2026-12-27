<script lang="ts">
import { DropdownMenu as DropdownMenuPrimitive } from 'bits-ui'
import { cn } from '../../utils/utils.js'

let {
  ref = $bindable(null),
  class: className,
  inset,
  variant = 'default',
  ...restProps
}: DropdownMenuPrimitive.ItemProps & { inset?: boolean; variant?: 'default' | 'destructive' } = $props()
</script>

<DropdownMenuPrimitive.Item
  bind:ref
  data-slot="dropdown-menu-item"
  data-inset={inset || undefined}
  data-variant={variant}
  class={cn(
    "gap-2 rounded-[7px] px-3 py-[7px] text-sm data-highlighted:bg-brand-soft data-highlighted:text-foreground data-inset:pl-8 data-[variant=destructive]:text-destructive data-[variant=destructive]:data-highlighted:bg-destructive-soft data-[variant=destructive]:data-highlighted:text-destructive [&_svg:not([class*='size-'])]:size-4 data-[variant=destructive]:*:[svg]:text-destructive group/dropdown-menu-item relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
    className,
  )}
  {...restProps} />
