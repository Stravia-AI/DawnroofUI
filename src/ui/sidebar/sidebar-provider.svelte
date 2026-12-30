<script lang="ts">
import { getShellContext } from '../../utils/shell-context.js'
import * as Tooltip from '../tooltip/index.js'
import { cn, type WithElementRef } from '../../utils/utils.js'
import { SIDEBAR_WIDTH, SIDEBAR_WIDTH_ICON } from './constants.js'
import { setSidebar } from './context.svelte.js'
import type { HTMLAttributes } from 'svelte/elements'

let {
  ref = $bindable(null),
  open = $bindable(true),
  openMobile = $bindable(false),
  isMobile,
  onOpenChange,
  class: className,
  style,
  children,
  ...restProps
}: WithElementRef<HTMLAttributes<HTMLDivElement>> & {
  open?: boolean
  openMobile?: boolean
  isMobile: boolean
  onOpenChange?: (open: boolean) => void
} = $props()

const shell = getShellContext()
setSidebar({
  open: () => open,
  setOpen: (value) => {
    open = value
    onOpenChange?.(value)
  },
  openMobile: () => openMobile,
  setOpenMobile: (value) => {
    openMobile = value
  },
  isMobile: () => isMobile,
})
</script>

<Tooltip.Provider delayDuration={0}>
  <div
    data-slot="sidebar-wrapper"
    style="--sidebar-width: {SIDEBAR_WIDTH}; --sidebar-width-icon: {SIDEBAR_WIDTH_ICON}; {style ?? ''}"
    class={cn('group/sidebar-wrapper relative overflow-x-clip flex w-full has-data-[variant=inset]:bg-sidebar', shell.embedded ? 'min-h-full' : 'min-h-svh', className)}
    bind:this={ref}
    {...restProps}>
    {@render children?.()}
  </div>
</Tooltip.Provider>
