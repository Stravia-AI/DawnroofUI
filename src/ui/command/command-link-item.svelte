<script lang="ts">
import { Command as CommandPrimitive } from 'bits-ui'
import { cn } from '../../utils/utils.js'

let { ref = $bindable(null), class: className, ...restProps }: CommandPrimitive.LinkItemProps = $props()
</script>

<CommandPrimitive.LinkItem
  bind:ref
  data-slot="command-item"
  class={cn(
    "relative flex cursor-default items-center gap-2 shrink-0 rounded-[7px] px-2.5 py-[7px] text-sm outline-hidden select-none data-selected:bg-brand-soft data-selected:text-foreground data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground",
    className,
  )}
  {...restProps} />
