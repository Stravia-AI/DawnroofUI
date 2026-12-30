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
</script>

<div class={['top-nav-shell min-h-0 min-w-0 bg-background tabular-nums', shell.embedded ? 'h-full' : 'standalone h-dvh',
  !shell.scrollRoot && 'shell-main dawnroof-scroll overflow-auto']}>
  {#if !shell.embedded}
    <header class={sticky ? 'sticky top-0 z-10' : undefined}>
      <div class="inner flex min-h-14 items-center gap-x-5">
        {@render brand?.()}
        {#if nav}<nav aria-label={navLabel}>{@render nav()}</nav>{/if}
        {#if headerTrailing}<div class="ml-auto shrink-0">{@render headerTrailing()}</div>{/if}
      </div>
    </header>
  {/if}
  <div class="inner">
    {@render identity?.()}
    {@render statusBanners?.()}
    <svelte:element this={shell.ownsMain ? 'main' : 'div'} inert={busy} class="shell-content min-w-0 py-4">
      {@render children()}
    </svelte:element>
  </div>
</div>

<style>
.top-nav-shell { container: top-nav / inline-size; }
.standalone { padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left); }
.inner { max-width: var(--shell-content-max-width, 70rem); margin-inline: auto; padding-inline: var(--page-inset); }
.shell-content { container: shell-content / inline-size; }
header {
  background: var(--shell-topbar-bg, var(--shell-chrome-bg));
  color: var(--shell-topbar-fg, var(--foreground));
  border-bottom: 1px solid var(--shell-topbar-border, var(--border));
}
nav { display: flex; min-width: 0; overflow-x: auto; white-space: nowrap; }
header :global(:is(a,button)) { flex: none; min-height: 2.75rem; min-width: 2.75rem; outline-offset: -3px; }
nav :global([aria-current='page']) { color: var(--shell-topbar-active, var(--brand)); box-shadow: inset 0 -2px currentColor; }
@container top-nav (width < 40rem) {
  header .inner { flex-wrap: wrap; }
  nav { order: 1; flex-basis: 100%; }
}
</style>
