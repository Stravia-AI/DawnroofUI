<script lang="ts">
import PanelLeftIcon from '@lucide/svelte/icons/panel-left'
import { Button, type ButtonProps } from '../button/index.js'
import { cn } from '../../utils/utils.js'
import { useSidebar } from './context.svelte.js'

let { label = 'Toggle Sidebar', ref = $bindable(null), class: className, onclick, ...restProps }: ButtonProps & { label?: string } = $props()

const sidebar = useSidebar()
</script>

<Button
  bind:ref
  data-sidebar="trigger"
  data-slot="sidebar-trigger"
  variant="ghost"
  size="icon-sm"
  class={cn(className)}
  type="button"
  onclick={(e: MouseEvent) => {
    ;(onclick as ((event: MouseEvent) => void) | undefined)?.(e)
    sidebar.toggle()
  }}
  {...restProps}>
  <PanelLeftIcon />
  <span class="sr-only">{label}</span>
</Button>
