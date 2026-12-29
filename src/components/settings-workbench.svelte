<script lang="ts">
import { tick } from 'svelte'
import Search from '@lucide/svelte/icons/search'
import X from '@lucide/svelte/icons/x'
import { Button } from '../ui/button/index.js'
import { Input } from '../ui/input/index.js'
import { consumeCompositionKey } from '../utils/composition-key.js'
import { searchSettings } from '../utils/settings-search.js'
import type { SettingsSearchResult, SettingsWorkbenchProps } from './settings-types.js'

let {
  sections, active = $bindable(''), query = $bindable(''), results, searchable,
  searchPlaceholder = '搜索设置项', clearLabel = '清空搜索', navAriaLabel = '设置分类',
  emptyLabel = '没有匹配的设置项', resultCountLabel = n => `匹配到 ${n} 项`,
  railWidth = '12.5rem', contentMaxWidth = '38rem', onselectresult, renderResult, children,
}: SettingsWorkbenchProps = $props()

let input = $state<HTMLInputElement | null>(null)
let panel: HTMLDivElement
let composing = false
const showSearch = $derived(searchable ?? results !== undefined)
const matches = $derived(results && query.trim() ? searchSettings(results, query) : null)
$effect(() => {
  if (!active && sections.length) active = sections[0].id
})

function clear() {
  query = ''
  input?.focus({ preventScroll: true })
}

async function select(item: SettingsSearchResult) {
  if (onselectresult) return onselectresult(item)
  active = item.sectionId
  query = ''
  await tick()
  panel?.focus({ preventScroll: true })
}
</script>

<div class="workbench" data-slot="settings-workbench" style:--rail-width={railWidth} style:--panel-width={contentMaxWidth}>
  <div class="layout">
    <div class="min-w-0 space-y-3">
      {#if showSearch}
        <div class="relative">
          <Search class="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input bind:ref={input} bind:value={query} placeholder={searchPlaceholder} aria-label={searchPlaceholder}
            class="h-9 ps-9 pe-9"
            oncompositionstart={() => composing = true}
            oncompositionend={() => composing = false}
            onkeydown={(event) => {
              if (consumeCompositionKey(event, composing)) return
              if (event.key === 'Escape' && query) {
                event.preventDefault()
                event.stopPropagation()
                clear()
              }
            }} />
          {#if query}
            <Button type="button" size="icon-sm" variant="ghost" class="absolute end-1 top-1" aria-label={clearLabel} onclick={clear}><X /></Button>
          {/if}
        </div>
      {/if}
      <nav aria-label={navAriaLabel}>
        {#each sections as section (section.id)}
          <button type="button" aria-current={(active || sections[0]?.id) === section.id ? 'page' : undefined}
            onclick={() => { active = section.id; query = '' }}
            class="flex shrink-0 items-center justify-between gap-2 rounded-lg px-3 py-2 text-start text-sm hover:bg-muted focus-visible:-outline-offset-2">
            {section.label}
            {#if section.badge != null}<span class="text-xs tabular-nums">{section.badge}</span>{/if}
          </button>
        {/each}
      </nav>
    </div>
    <div bind:this={panel} tabindex="-1" class="min-w-0 outline-none" data-slot="settings-workbench-panel">
      {#if matches}
        <p role="status" class="flex min-h-9 items-center text-sm text-muted-foreground">
          {matches.length ? resultCountLabel(matches.length) : emptyLabel}
        </p>
        {#if matches.length}
          <ul class="divide-y border-t">
            {#each matches as item (`${item.sectionId}:${item.id}`)}
              <li class="min-w-0 wrap-anywhere">
                {#if renderResult}
                  {@render renderResult(item)}
                {:else}
                  <button type="button" class="flex w-full flex-col gap-1 py-3 text-start hover:text-brand" onclick={() => select(item)}>
                    {#if item.sectionLabel}<span class="text-xs text-muted-foreground">{item.sectionLabel}</span>{/if}
                    <span class="text-sm font-medium">{item.label}</span>
                    {#if item.description}<span class="text-xs text-muted-foreground">{item.description}</span>{/if}
                  </button>
                {/if}
              </li>
            {/each}
          </ul>
        {/if}
      {:else}
        {@render children()}
      {/if}
    </div>
  </div>
</div>

<style>
.workbench { container: workbench / inline-size; }
.layout { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.5rem; }
nav {
  display: flex;
  gap: .25rem;
  overflow-x: auto;
  scrollbar-width: none;
  overscroll-behavior-x: contain;
  white-space: nowrap;
}
nav::-webkit-scrollbar { display: none; }
nav [aria-current='page'] { background: var(--sidebar-accent); color: var(--sidebar-accent-foreground); }
nav button { min-height: 2.75rem; padding-inline: 1rem; }
@container workbench (min-width: 44rem) {
  nav button { min-height: 2.25rem; padding-inline: .75rem; }
  .layout {
    grid-template-columns: var(--rail-width) minmax(0, var(--panel-width));
    gap: 2rem;
  }
  nav { flex-direction: column; white-space: normal; overflow-wrap: anywhere; }
}
</style>
