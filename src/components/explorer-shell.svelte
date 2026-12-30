<script lang="ts">
import type { Snippet } from 'svelte'
import PanelLeft from '@lucide/svelte/icons/panel-left'
import PanelRight from '@lucide/svelte/icons/panel-right'
import * as Sidebar from '../ui/sidebar/index.js'
import { resolveShellContext } from '../utils/shell-context.js'
import SplitInspector from './split-inspector.svelte'

let {
  embedded, portalTarget, headerLeading, headerTrailing, statusBanners, children, sidebar,
  sidebarWidth = 'var(--explorer-sidebar-width, 15rem)', sidebarLabel = '资源树',
  sidebarOpen = $bindable(false), collapsed = $bindable(false),
  inspector, inspectorLabel = '检查器', inspectorOpen = $bindable(false),
  inspectorWidth = $bindable(360), keepAlive = false, busy = false, closeLabel = '关闭',
}: {
  embedded?: boolean
  portalTarget?: HTMLElement | null
  headerLeading?: Snippet
  headerTrailing?: Snippet
  statusBanners?: Snippet
  children: Snippet
  sidebar?: Snippet
  sidebarWidth?: string
  sidebarLabel?: string
  /** 窄屏抽屉与桌面折叠状态分开保存。 */
  sidebarOpen?: boolean
  collapsed?: boolean
  inspector?: Snippet
  inspectorLabel?: string
  inspectorOpen?: boolean
  inspectorWidth?: number
  keepAlive?: boolean
  busy?: boolean
  closeLabel?: string
} = $props()
const shell = resolveShellContext(() => embedded, () => portalTarget)
const external = $derived(shell.embedded && !!shell.scrollRoot)
let width = $state(0)
const narrow = $derived(width > 0 && width < 768)
</script>

<div bind:clientWidth={width} class={['explorer-shell flex min-w-0 flex-col bg-background tabular-nums',
  external ? 'min-h-full' : shell.embedded ? 'h-full min-h-0' : 'standalone h-dvh min-h-0']}>
  {#if sidebar || inspector || headerLeading || headerTrailing}
    <div class="toolbar flex min-h-11 shrink-0 items-center gap-2 border-b px-2">
      {#if sidebar}
        <button type="button" aria-label={sidebarLabel} aria-expanded={narrow ? sidebarOpen : !collapsed}
          onclick={() => { if (narrow) sidebarOpen = !sidebarOpen; else collapsed = !collapsed }}>
          <PanelLeft class="size-4" />
        </button>
      {/if}
      {@render headerLeading?.()}
      <div class="ml-auto min-w-0">{@render headerTrailing?.()}</div>
      {#if inspector}
        <button type="button" aria-label={inspectorLabel} aria-expanded={inspectorOpen} onclick={() => inspectorOpen = !inspectorOpen}>
          <PanelRight class="size-4" />
        </button>
      {/if}
    </div>
  {/if}
  {@render statusBanners?.()}
  <Sidebar.Provider isMobile={narrow} bind:openMobile={sidebarOpen} open={!collapsed} onOpenChange={open => collapsed = !open}
    class={external ? 'min-h-0 flex-auto' : 'min-h-0 flex-1'} style="--sidebar-width: {sidebarWidth}">
    {#if sidebar}
      <Sidebar.Root title={sidebarLabel} {closeLabel}>
        <Sidebar.Content inert={!narrow && collapsed} class="dawnroof-scroll border-r">{@render sidebar()}</Sidebar.Content>
      </Sidebar.Root>
    {/if}
    <svelte:element this={shell.ownsMain ? 'main' : 'div'} inert={busy} class="flex min-h-0 min-w-0 flex-1">
      {#if inspector}
        <SplitInspector bind:open={inspectorOpen} bind:width={inspectorWidth} label={inspectorLabel} {inspector} {keepAlive} {busy} {closeLabel}>
          <div class="shell-content">{@render children()}</div>
        </SplitInspector>
      {:else}
        <div class={['shell-content flex-1', !shell.scrollRoot && 'shell-main dawnroof-scroll overflow-auto']}>{@render children()}</div>
      {/if}
    </svelte:element>
  </Sidebar.Provider>
</div>

<style>
.standalone { padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left); }
.toolbar {
  background: var(--shell-topbar-bg, var(--shell-chrome-bg));
  color: var(--shell-topbar-fg, var(--foreground));
  border-color: var(--shell-topbar-border, var(--border));
}
button { display: grid; place-items: center; width: 44px; height: 44px; }
.shell-content { container: shell-content / inline-size; min-width: 0; }
</style>
