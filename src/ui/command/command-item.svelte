<script lang="ts">
import { Command as CommandPrimitive } from 'bits-ui'
import CheckIcon from '@lucide/svelte/icons/check'
import { cn } from '../../utils/utils.js'

let {
  ref = $bindable(null),
  class: className,
  children,
  child: customChild,
  'aria-selected': selected,
  ...restProps
}: CommandPrimitive.ItemProps = $props()
</script>

<CommandPrimitive.Item
  bind:ref
  data-slot="command-item"
  class={cn(
    "group/command-item relative flex cursor-default items-center gap-2 shrink-0 rounded-[7px] px-2.5 py-[7px] text-sm outline-hidden select-none data-[checked=true]:bg-brand-selected data-selected:bg-brand-soft! data-selected:text-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    className,
  )}
  {...restProps}>
  {#snippet child({ props })}
    <!-- Command 用 data-selected 跟踪键盘高亮，列表可独立声明实际选中态。 -->
    {@const itemProps = selected === undefined ? props : { ...props, 'aria-selected': selected }}
    {#if customChild}
      {@render customChild({ props: itemProps })}
    {:else}
      <div {...itemProps}>
        {@render children?.()}
        <CheckIcon
          class="text-brand ml-auto opacity-0 group-has-[[data-slot=command-shortcut]]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" />
      </div>
    {/if}
  {/snippet}
</CommandPrimitive.Item>
