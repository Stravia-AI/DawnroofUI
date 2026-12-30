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

<header class="flex shrink-0 items-center gap-2 border-b px-4 tabular-nums backdrop-blur-md" style:padding-top={shell.embedded ? undefined : 'env(safe-area-inset-top)'}>
  {@render leading?.()}
  <div class="flex min-h-14 min-w-0 flex-1 flex-col justify-center py-1">
    {#if titleSlot}{@render titleSlot()}{:else if title}<h1 class="truncate text-[17px] font-semibold tracking-tight">{title}</h1>{/if}
    {#if subtitle}<p class="truncate text-xs text-muted-foreground">{subtitle}</p>{/if}
  </div>
  {@render trailing?.()}
</header>

<style>
header {
  color: var(--shell-topbar-fg, var(--foreground));
  background: var(--shell-topbar-bg, color-mix(in oklch, var(--background) 90%, transparent));
  border-color: var(--shell-topbar-border, color-mix(in oklch, var(--border) 70%, transparent));
}
header :global(:is(a,button)) { min-width: 44px; min-height: 44px; }
</style>
