<script lang="ts">
import type { BottomNavItem } from './layout-types.js'
import { resolveShellContext } from '../utils/shell-context.js'

let { embedded, items, current = $bindable(), ariaLabel = '主导航' }: {
  embedded?: boolean
  items: readonly BottomNavItem[]
  current?: string
  ariaLabel?: string
} = $props()
const shell = resolveShellContext(() => embedded)
</script>

<nav aria-label={ariaLabel} class="flex shrink-0 border-t bg-background tabular-nums" style:padding-bottom={shell.embedded ? undefined : 'env(safe-area-inset-bottom)'}>
  {#each items as item (item.id)}
    <button type="button" aria-current={item.id === current ? 'page' : undefined} onclick={() => current = item.id}
      class="flex min-h-14 min-w-11 flex-1 flex-col items-center justify-center gap-1 text-xs text-muted-foreground outline-offset-[-3px] aria-[current=page]:font-semibold aria-[current=page]:text-brand">
      <span class="relative">
        {@render item.icon?.()}
        {#if item.badge != null}
          <span class="absolute -top-1 left-full rounded-full bg-brand px-1 text-[10px] text-brand-foreground">{item.badge}</span>
        {:else if item.dot}
          <span class="absolute -right-1 -top-1 size-2 rounded-full bg-brand"><span class="sr-only">有更新</span></span>
        {/if}
      </span>
      <span class="max-w-full truncate">{item.label}</span>
    </button>
  {/each}
</nav>
