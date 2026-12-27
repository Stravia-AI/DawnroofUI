<script lang="ts">
import { Command as CommandPrimitive } from 'bits-ui'
import { cn } from '../../utils/utils.js'

let { ref = $bindable(null), class: className, ...restProps }: CommandPrimitive.ListProps = $props()
</script>

<CommandPrimitive.List
  bind:ref
  data-slot="command-list"
  class={cn('dawnroof-scroll flex flex-col gap-1 p-1.5 pr-2 max-h-[min(18rem,var(--bits-popover-content-available-height,18rem))] scroll-py-1.5 outline-none overflow-x-hidden overflow-y-auto', className)}
  {...restProps} />
