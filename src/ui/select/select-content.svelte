<script lang="ts">
import { Select as SelectPrimitive } from 'bits-ui'
import { cn, type WithoutChild } from '../../utils/utils.js'
import type { WithoutChildrenOrChild } from '../../utils/utils.js'
import SelectPortal from './select-portal.svelte'
import type { ComponentProps } from 'svelte'

let {
  ref = $bindable(null),
  class: className,
  sideOffset = 4,
  portalProps,
  children,
  preventScroll = true,
  ...restProps
}: WithoutChild<SelectPrimitive.ContentProps> & {
  portalProps?: WithoutChildrenOrChild<ComponentProps<typeof SelectPortal>>
} = $props()
</script>

<SelectPortal {...portalProps}>
  <SelectPrimitive.Content
    bind:ref
    {sideOffset}
    {preventScroll}
    data-slot="select-content"
    class={cn(
      'min-w-36 rounded-[10px] bg-popover text-popover-foreground shadow-md dark:inset-shadow-[0_1px_0_rgb(255_255_255/0.045)] ring-1 ring-foreground/10 duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 relative isolate z-50 overflow-hidden',
      className,
    )}
    {...restProps}>
    <SelectPrimitive.Viewport
      class="dawnroof-scroll flex max-h-[min(18rem,var(--bits-select-content-available-height))] w-full min-w-(--bits-select-anchor-width) flex-col gap-1 scroll-py-1.5 p-1.5 pr-2">
      {@render children?.()}
    </SelectPrimitive.Viewport>
  </SelectPrimitive.Content>
</SelectPortal>
