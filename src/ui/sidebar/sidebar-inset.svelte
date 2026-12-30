<script lang="ts">
import { getShellContext } from '../../utils/shell-context.js'
import { cn, type WithElementRef } from '../../utils/utils.js'
import type { HTMLAttributes } from 'svelte/elements'

let {
  ref = $bindable(null),
  class: className,
  children,
  ...restProps
}: WithElementRef<HTMLAttributes<HTMLElement>> = $props()
const shell = getShellContext()
</script>

<svelte:element this={shell.ownsMain ? 'main' : 'div'}
  bind:this={ref}
  data-slot="sidebar-inset"
  class={cn(
    'bg-background relative flex w-full flex-1 flex-col',
    !shell.embedded && 'md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow-sm md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2',
    className,
  )}
  {...restProps}>
  {@render children?.()}
</svelte:element>
