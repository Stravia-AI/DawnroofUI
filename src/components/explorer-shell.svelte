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

<div bind:clientWidth={width} class={['explorer-shell flex min-w-0 flex-col tabular-nums',
  shell.embedded ? 'embedded bg-background' : 'standalone bg-sidebar',
  external ? 'min-h-full' : shell.embedded ? 'h-full min-h-0' : 'h-dvh min-h-0']}>
  {#if sidebar || inspector || headerLeading || headerTrailing}
    <div class="toolbar flex h-10 shrink-0 items-center gap-2 px-2">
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
        <Sidebar.Content inert={!narrow && collapsed} class={['dawnroof-scroll gap-0.5 p-2', shell.embedded && 'border-r']}>{@render sidebar()}</Sidebar.Content>
      </Sidebar.Root>
    {/if}
    <svelte:element this={shell.ownsMain ? 'main' : 'div'} inert={busy}
      class={['workspace flex min-h-0 min-w-0 flex-1 bg-background', !shell.embedded && !narrow && 'floating overflow-clip rounded-xl border border-border']}>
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
.embedded {
  --sidebar-surface: color-mix(in oklch, var(--rail) 45%, var(--card));
}
.toolbar {
  background: var(--shell-topbar-bg, transparent);
  color: var(--shell-topbar-fg, var(--foreground));
}
.embedded .toolbar { border-bottom: 1px solid var(--shell-topbar-border, var(--border)); }
button { display: grid; place-items: center; flex: none; width: 2rem; height: 2rem; border-radius: var(--radius-md); }
button:hover { background: var(--accent); }
.floating { margin: 0 var(--shell-gutter) var(--shell-gutter) 0; box-shadow: var(--elevation-card); }
:global(.dark) .floating { box-shadow: inset 0 1px 0 rgb(255 255 255 / .055), var(--elevation-card); }
.workspace {
  --inspector-surface: color-mix(in oklch, var(--card) 64%, transparent);
  --inspector-divider: color-mix(in oklch, var(--border) 75%, transparent);
}
.shell-content { container: shell-content / inline-size; min-width: 0; }
</style>
