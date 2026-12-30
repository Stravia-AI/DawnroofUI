<script lang="ts">
import type { Snippet } from 'svelte'
import { resolveShellContext } from '../utils/shell-context.js'

let {
  embedded, sticky = true, busy = false, brand, nav, navLabel = '主导航', headerTrailing,
  identity, statusBanners, children,
}: {
  embedded?: boolean
  sticky?: boolean
  busy?: boolean
  brand?: Snippet
  nav?: Snippet
  navLabel?: string
  headerTrailing?: Snippet
  identity?: Snippet
  statusBanners?: Snippet
  children: Snippet
} = $props()
const shell = resolveShellContext(() => embedded)
let headerHeight = $state(0)
const external = $derived(shell.embedded && !!shell.scrollRoot)
</script>

<div style:--shell-sticky-offset={external ? undefined : `${sticky && !shell.embedded ? headerHeight : 0}px`}
  class={['top-nav-shell min-w-0 bg-background tabular-nums',
    external ? 'min-h-full' : shell.embedded ? 'h-full min-h-0' : 'standalone h-dvh min-h-0',
    !external && 'shell-main dawnroof-scroll overflow-auto']}>
  {#if !shell.embedded}
    <header bind:offsetHeight={headerHeight} class={sticky ? 'sticky top-0 z-20' : undefined}>
      <div class="inner flex min-h-14 items-center gap-x-5">
        {@render brand?.()}
        {#if nav}<nav aria-label={navLabel}>{@render nav()}</nav>{/if}
        {#if headerTrailing}<div class="ml-auto shrink-0">{@render headerTrailing()}</div>{/if}
      </div>
    </header>
  {/if}
  <div class="inner">
    {#if identity}<div class="mb-1 pt-5 text-sm text-muted-foreground">{@render identity()}</div>{/if}
    {@render statusBanners?.()}
    <svelte:element this={shell.ownsMain ? 'main' : 'div'} inert={busy} class="shell-content min-w-0 py-4">
      {@render children()}
    </svelte:element>
  </div>
</div>

<style>
.top-nav-shell {
  container: top-nav / inline-size;
  scroll-padding-block-start: calc(var(--shell-sticky-offset) + var(--sticky-tabs-height, 0px));
}
.standalone { padding-bottom: env(safe-area-inset-bottom); }
.standalone .inner {
  padding-left: max(var(--page-inset), env(safe-area-inset-left));
  padding-right: max(var(--page-inset), env(safe-area-inset-right));
}
.inner { max-width: var(--shell-content-max-width, 70rem); margin-inline: auto; padding-inline: var(--page-inset); }
.shell-content { container: shell-content / inline-size; }
header {
  padding-top: env(safe-area-inset-top);
  background: var(--shell-topbar-bg, var(--shell-chrome-bg));
  color: var(--shell-topbar-fg, var(--foreground));
  border-bottom: 1px solid var(--shell-topbar-border, var(--border));
}
nav { display: flex; align-self: stretch; min-width: 0; overflow-x: auto; white-space: nowrap; }
header :global(:is(a,button)) { flex: none; min-height: 2.75rem; min-width: 2.75rem; outline-offset: -3px; }
nav :global([aria-current='page']) {
  color: var(--shell-topbar-accent, var(--shell-topbar-active, var(--primary)));
  font-weight: 600;
  box-shadow: inset 0 -2px currentColor;
}
@container top-nav (width < 40rem) {
  header .inner { flex-wrap: wrap; }
  nav { order: 1; flex-basis: 100%; }
}
</style>
