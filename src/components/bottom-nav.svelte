<script lang="ts">
import type { BottomNavItem } from './layout-types.js'
import { resolveShellContext } from '../utils/shell-context.js'

let { embedded, items, current = $bindable(), ariaLabel = '主导航', dotLabel = '有更新', onnavigate }: {
  embedded?: boolean
  items: readonly BottomNavItem[]
  current?: string
  ariaLabel?: string
  dotLabel?: string
  onnavigate?: (item: BottomNavItem, event: MouseEvent) => void
} = $props()
const shell = resolveShellContext(() => embedded)
const itemClass = 'flex min-h-14 min-w-11 flex-1 flex-col items-center justify-center gap-1 text-xs text-muted-foreground outline-offset-[-3px] aria-[current=page]:font-semibold aria-[current=page]:text-brand'

function navigate(item: BottomNavItem, event: MouseEvent) {
  if (item.href != null && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return
  current = item.id
  onnavigate?.(item, event)
}
</script>

<nav aria-label={ariaLabel} class="flex shrink-0 border-t bg-background tabular-nums" style:padding-bottom={shell.embedded ? undefined : 'env(safe-area-inset-bottom)'}>
  {#each items as item (item.id)}
    {@const active = item.id === current ? 'page' : undefined}
    {#snippet content()}
      <span class="relative">
        {@render item.icon?.()}
        {#if item.badge != null}
          <span class="absolute -top-1 left-full rounded-full bg-brand px-1 text-[10px] text-brand-foreground">{item.badge}</span>
        {:else if item.dot}
          <span class="absolute -right-1 -top-1 size-2 rounded-full bg-brand"><span class="sr-only">{dotLabel}</span></span>
        {/if}
      </span>
      <span class="max-w-full truncate">{item.label}</span>
    {/snippet}
    {#if item.href != null}
      <a href={item.href} class={itemClass} aria-current={active} onclick={event => navigate(item, event)}>{@render content()}</a>
    {:else}
      <button type="button" class={itemClass} aria-current={active} onclick={event => navigate(item, event)}>{@render content()}</button>
    {/if}
  {/each}
</nav>
