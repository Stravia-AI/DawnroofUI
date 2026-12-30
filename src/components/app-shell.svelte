<script lang="ts">
import { resolveShellContext, type ShellEmbedNav } from '../utils/shell-context.js'
import { MediaQuery } from 'svelte/reactivity'
import type { Snippet } from 'svelte'
import PanelLeft from '@lucide/svelte/icons/panel-left'
import * as Sheet from '../ui/sheet/index.js'

const id = $props.id()
let {
  collapsed = $bindable(false), drawerOpen = $bindable(false), mainId = `${id}-main`,
  navLabel = '主导航', skipToContentLabel = '跳到主要内容', closeLabel = '关闭',
  embedded, embeddedNav = 'none', portalTarget, statusBanners, busy = false,
  headerLeading, headerTrailing, brand, sidebar, sidebarFooter, children,
}: {
  embedded?: boolean
  embeddedNav?: ShellEmbedNav
  portalTarget?: HTMLElement | null
  statusBanners?: Snippet
  busy?: boolean
  collapsed?: boolean
  drawerOpen?: boolean
  mainId?: string
  navLabel?: string
  skipToContentLabel?: string
  closeLabel?: string
  headerLeading?: Snippet
  headerTrailing?: Snippet
  brand?: Snippet<[boolean]>
  sidebar: Snippet<[boolean]>
  sidebarFooter?: Snippet<[boolean]>
  children: Snippet
} = $props()

const shell = resolveShellContext(() => embedded, () => portalTarget)
const externalScroll = $derived(shell.embedded && !!shell.scrollRoot)
const desktop = new MediaQuery('(min-width: 48rem)')
let toggleButton = $state<HTMLButtonElement>()
$effect(() => {
  if (shell.embedded || desktop.current) drawerOpen = false
})

$effect(() => {
  if (!shell.ownsShortcuts) return
  window.addEventListener('keydown', shortcut)
  return () => window.removeEventListener('keydown', shortcut)
})

function toggle() {
  if (shell.embedded || desktop.current) collapsed = !collapsed
  else drawerOpen = !drawerOpen
}

function shortcut(event: KeyboardEvent) {
  if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey || event.shiftKey ||
    !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'b') return
  if (event.composedPath().some(target => target instanceof HTMLElement && (target.isContentEditable ||
    target.matches('input, textarea, select, [role="textbox"]')))) return
  if (document.querySelector('dialog[open], [aria-modal="true"], [role="dialog"], [role="alertdialog"]')) return
  event.preventDefault()
  toggle()
}
</script>

{#snippet navigation(compact: boolean)}
  {#if brand}<div class="brand">{@render brand(compact)}</div>{/if}
  <nav class="dawnroof-scroll" aria-label={navLabel} data-compact={compact}>{@render sidebar(compact)}</nav>
  {@render sidebarFooter?.(compact)}
{/snippet}

<div class="dawnroof-shell" data-collapsed={collapsed} data-embedded={shell.embedded ? embeddedNav : undefined} data-external={externalScroll || undefined}>
  {#if shell.ownsMain}
    <a class="skip-to-content sr-only focus:not-sr-only" href="#{mainId}">{skipToContentLabel}</a>
  {/if}
  {#if !shell.embedded}
    <header>
      <button type="button" bind:this={toggleButton} aria-label={navLabel} aria-expanded={desktop.current ? !collapsed : drawerOpen}
        class="dawnroof-hit relative grid place-items-center rounded-md hover:bg-accent" onclick={toggle}>
        <PanelLeft class="size-4" />
      </button>
      {@render headerLeading?.()}
      <div class="ml-auto min-w-0">{@render headerTrailing?.()}</div>
    </header>
    <div class="shell-sidebar">{@render navigation(collapsed)}</div>
  {:else}
    {#if embeddedNav === 'rail'}
      <div class="rail">
        <nav class="dawnroof-scroll" aria-label={navLabel} data-compact="true">{@render sidebar(true)}</nav>
        {@render sidebarFooter?.(true)}
      </div>
    {:else if embeddedNav === 'tabs'}
      <nav class="tabs dawnroof-scroll" aria-label={navLabel}>{@render sidebar(false)}</nav>
    {/if}
  {/if}
  <div class={['shell-frame', !shell.embedded && 'md:rounded-xl']}>
    <svelte:element this={shell.ownsMain ? 'main' : 'div'} id={shell.ownsMain ? mainId : undefined}
      tabindex={shell.ownsMain ? -1 : undefined} class={!externalScroll ? 'shell-main dawnroof-scroll' : undefined}>
      <div class="shell-content" inert={busy && !statusBanners}>
        {@render statusBanners?.()}
        {#if statusBanners}
          <div class="flex min-h-0 flex-1 flex-col" inert={busy}>{@render children()}</div>
        {:else}
          {@render children()}
        {/if}
      </div>
    </svelte:element>
  </div>
</div>

{#if !shell.embedded}
<Sheet.Root bind:open={drawerOpen}>
  <Sheet.Content to={shell.portalTarget} scoped={shell.scopeOverlays} side="left" width="min(20rem, 92vw)" {closeLabel}
    class="bg-sidebar [&_[data-slot=sheet-close]]:size-11"
    onCloseAutoFocus={(event) => { event.preventDefault(); toggleButton?.focus() }}>
    <Sheet.Title class="sr-only">{navLabel}</Sheet.Title>
    <div class="drawer">{@render navigation(false)}</div>
  </Sheet.Content>
</Sheet.Root>
{/if}

<style>
.dawnroof-shell {
  --shell-target: 2.75rem;
  display: grid;
  height: 100dvh;
  overflow: hidden;
  grid-template-rows: auto minmax(0, 1fr);
  grid-template-columns: minmax(0, 1fr);
  background: var(--shell-chrome-bg);
  padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
}
.skip-to-content:focus {
  position: fixed;
  z-index: 60;
  background: var(--background);
  padding: .75rem;
}
header, .brand {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: var(--shell-gutter);
  padding-block: 0;
  padding-inline: var(--shell-gutter);
  min-height: max(var(--shell-titlebar-height), var(--shell-target, 2.75rem));
}
header button { width: var(--shell-target); height: var(--shell-target); flex: none; }
.shell-sidebar { display: none; }
.drawer {
  display: flex;
  flex-direction: column;
  min-height: 0;
  flex: 1;
  padding: calc(max(0.5rem, env(safe-area-inset-top)) + 2.75rem)
    env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
}
nav { flex: 1; overflow: auto; padding: var(--shell-gutter) .375rem; }
nav :global(:is(a, button)) { min-height: var(--shell-target, 2.75rem); }
nav :global([aria-current='page']) {
  background: var(--sidebar-accent);
  color: var(--sidebar-accent-foreground);
}
nav[data-compact='true'] :global([aria-current='page']::before) { content: none; }
/* 外框裁切滚动条和吸顶内容，原生 main 仍是唯一的主滚动区。 */
.shell-frame {
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: var(--background);
  border-top: 1px solid var(--shell-main-border);
}
.shell-main {
  height: 100%;
  overflow: auto;
  outline-offset: -2px;
  scroll-padding-block-start: calc(var(--sticky-tabs-height, 0px) + 1rem);
}
.shell-content {
  container: shell-content / inline-size;
  display: flex;
  flex-direction: column;
  flex: 1 0 auto;
  width: 100%;
  max-width: var(--content-max-width, none);
  margin-inline: auto;
  min-height: 100%;
  padding: var(--page-inset);
}
@media (width < 30rem) { header button { width: 2rem; } }
@media (min-width: 48rem) {
  .dawnroof-shell:not([data-embedded]) {
    --shell-target: 2rem;
    grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
  }
  .dawnroof-shell:not([data-embedded])[data-collapsed='true'] { grid-template-columns: var(--sidebar-width-icon) minmax(0, 1fr); }
  header { grid-column: 2; }
  .shell-sidebar { display: flex; flex-direction: column; grid-area: 1 / 1 / 3 / 2; }
  .dawnroof-shell:not([data-embedded]) > .shell-frame {
    margin-inline-end: var(--shell-gutter);
    margin-bottom: var(--shell-gutter);
    border: 0;
    box-shadow: 0 1px 2px rgb(17 20 23 / 0.04), 0 6px 20px -6px rgb(17 20 23 / 0.07);
  }
  :global(.dark) .dawnroof-shell:not([data-embedded]) > .shell-frame {
    box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.055),
      0 1px 2px rgb(0 0 0 / 0.25), 0 8px 24px -8px rgb(0 0 0 / 0.45);
  }
}
.dawnroof-shell[data-embedded] {
  height: 100%;
  min-height: 0;
  padding: 0;
  grid-template-rows: minmax(0, 1fr);
  container: embedded-shell / inline-size;
  background: transparent;
}
[data-embedded] > .shell-frame { border: 0; }
[data-embedded='rail'] { grid-template-columns: var(--sidebar-width-icon, 3rem) minmax(0, 1fr); }
.dawnroof-shell[data-embedded='tabs'] { grid-template-rows: auto minmax(0, 1fr); }
.rail {
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: color-mix(in oklch, var(--rail) 45%, var(--card));
  border-inline-end: 1px solid var(--border);
}
.rail nav { display: flex; flex-direction: column; align-items: center; gap: .375rem; padding: .625rem 0; }
.rail :global(:is(button, a)) {
  display: grid;
  place-items: center;
  flex: none;
  width: 2.25rem;
  height: 2.25rem;
  min-height: 2.25rem;
  border-radius: var(--radius);
}
.rail :global(:is(button, a):hover) { background: var(--accent); }
.tabs {
  display: flex;
  gap: 1.5rem;
  overflow-y: hidden;
  white-space: nowrap;
  padding: 0 1rem;
  border-bottom: 1px solid var(--border);
  background: var(--background);
}
.tabs :global(> *) { flex: none; }
.tabs :global(:is(button, a)) { color: var(--muted-foreground); outline-offset: -3px; }
.tabs :global(:is(button, a):hover) { color: var(--foreground); }
.tabs :global([aria-current='page']) {
  color: var(--brand);
  background: transparent;
  border-radius: 0;
  box-shadow: inset 0 -2px currentColor;
}
@container embedded-shell (min-width: 48rem) {
  .tabs { padding-inline: 1.5rem; }
}
.dawnroof-shell[data-external] {
  height: auto;
  min-height: 100%;
  grid-template-rows: minmax(0, auto);
  overflow: visible;
}
.dawnroof-shell[data-external][data-embedded='tabs'] { grid-template-rows: auto minmax(0, auto); }
[data-external] > .shell-frame { overflow: visible; }
</style>
