<script lang="ts">
import type { Snippet } from 'svelte'
import { resolveShellContext } from '../utils/shell-context.js'

let { embedded, leading, title, titleSlot, subtitle, trailing }: {
  embedded?: boolean
  leading?: Snippet
  title?: string
  titleSlot?: Snippet
  subtitle?: string
  trailing?: Snippet
} = $props()
const shell = resolveShellContext(() => embedded)
</script>

<header class="flex shrink-0 items-center gap-2 border-b px-3 tabular-nums" style:padding-top={shell.embedded ? undefined : 'env(safe-area-inset-top)'}>
  {@render leading?.()}
  <div class="flex min-h-14 min-w-0 flex-1 flex-col justify-center py-1">
    {#if titleSlot}{@render titleSlot()}{:else if title}<h1 class="truncate font-semibold">{title}</h1>{/if}
    {#if subtitle}<p class="truncate text-xs text-muted-foreground">{subtitle}</p>{/if}
  </div>
  {@render trailing?.()}
</header>

<style>
header {
  background: var(--shell-topbar-bg, var(--background));
  color: var(--shell-topbar-fg, var(--foreground));
  border-color: var(--shell-topbar-border, var(--border));
}
header :global(:is(a,button)) { min-width: 44px; min-height: 44px; }
</style>
