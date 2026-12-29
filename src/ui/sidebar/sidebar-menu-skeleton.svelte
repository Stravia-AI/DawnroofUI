<script lang="ts">
import { Skeleton } from '../skeleton/index.js'
import { cn, type WithElementRef } from '../../utils/utils.js'
import type { HTMLAttributes } from 'svelte/elements'

let {
  ref = $bindable(null),
  class: className,
  width = '70%',
  showIcon = false,
  children,
  ...restProps
}: WithElementRef<HTMLAttributes<HTMLElement>> & { showIcon?: boolean; width?: string } = $props()
</script>

<div
  bind:this={ref}
  data-slot="sidebar-menu-skeleton"
  data-sidebar="menu-skeleton"
  class={cn('h-8 gap-2 rounded-md px-2 flex items-center', className)}
  {...restProps}>
  {#if showIcon}
    <Skeleton class="size-4 rounded-md" data-sidebar="menu-skeleton-icon" />
  {/if}
  <Skeleton
    class="h-4 max-w-(--skeleton-width) flex-1"
    data-sidebar="menu-skeleton-text"
    style="--skeleton-width: {width};" />
  {@render children?.()}
</div>
