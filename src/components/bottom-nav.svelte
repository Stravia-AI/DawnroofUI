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
const itemClass = 'flex min-h-14 min-w-11 flex-1 flex-col items-center justify-center gap-0.5 text-xs text-muted-foreground outline-offset-[-3px] aria-[current=page]:font-medium aria-[current=page]:text-primary'

function navigate(item: BottomNavItem, event: MouseEvent) {
  if (item.href != null && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return
  onnavigate?.(item, event)
  if (!event.defaultPrevented) current = item.id
}
</script>

<nav aria-label={ariaLabel} class="flex shrink-0 border-t border-border/70 bg-background/90 tabular-nums backdrop-blur-md" style:padding-bottom={shell.embedded ? undefined : 'env(safe-area-inset-bottom)'}>
  {#each items as item (item.id)}
    {@const active = item.id === current ? 'page' : undefined}
    {#snippet content()}
      {#if item.icon}
        <span class={['inline-flex rounded-full px-3 py-0.5', active && 'bg-primary/10']}>
          <span class="relative inline-flex">
            {@render item.icon()}
            {#if item.badge != null}
              <span class="absolute -right-2 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] leading-none text-brand-foreground ring-2 ring-background">{item.badge}</span>
            {:else if item.dot}
              <span class="absolute -right-1 -top-0.5 size-2 rounded-full bg-brand ring-2 ring-background"><span class="sr-only">{dotLabel}</span></span>
            {/if}
          </span>
        </span>
      {/if}
      <span class="max-w-full truncate">{item.label}
        {#if !item.icon && item.badge != null}<span class="ms-1 rounded-full bg-brand px-1 text-[10px] text-brand-foreground">{item.badge}</span>
        {:else if !item.icon && item.dot}<span class="ms-1 inline-block size-2 rounded-full bg-brand"><span class="sr-only">{dotLabel}</span></span>{/if}
      </span>
    {/snippet}
    {#if item.href != null}
      <a href={item.href} class={itemClass} aria-current={active} onclick={event => navigate(item, event)}>{@render content()}</a>
    {:else}
      <button type="button" class={itemClass} aria-current={active} onclick={event => navigate(item, event)}>{@render content()}</button>
    {/if}
  {/each}
</nav>
