<script lang="ts">
import { AppShell, PALETTES, SURFACES } from '../src'
import * as Select from '../src/ui/select'
import * as Tooltip from '../src/ui/tooltip'
import { Button } from '../src/ui/button'
import Activity from '@lucide/svelte/icons/activity'
import Network from '@lucide/svelte/icons/network'
import Panels from '@lucide/svelte/icons/layout-dashboard'
import Settings from '@lucide/svelte/icons/settings'
import Moon from '@lucide/svelte/icons/moon'
import Sun from '@lucide/svelte/icons/sun'
import Overview from './Overview.svelte'
import Logs from './Logs.svelte'
import Preferences from './Preferences.svelte'
import Nodes from './Nodes.svelte'

const pages = [
  { name: '总览', icon: Panels, component: Overview },
  { name: '观测与日志', icon: Activity, component: Logs },
  { name: '网关节点', icon: Network, component: Nodes },
  { name: '系统设置', icon: Settings, component: Preferences },
]
let page = $state(0)
let drawerOpen = $state(false)
let dark = $state(false)
let palette = $state('dawn')
let surface = $state(0)
let mode = $state<'workspace' | 'table' | 'reading' | 'split' | 'standalone'>('workspace')
const View = $derived(pages[page].component)
$effect(() => {
  const root = document.documentElement
  root.classList.toggle('dark', dark)
  root.dataset.palette = palette
  root.dataset.surface = SURFACES[surface].id
})
function navigate(index: number) {
  drawerOpen = false
  page = index
  document.querySelector('.shell-main')?.scrollTo(0, 0)
}
</script>

<Tooltip.Provider>
  {#if mode === 'standalone'}
    <Nodes bind:mode />
  {:else}
    <AppShell bind:drawerOpen>
      {#snippet brand(compact)}
        <div class="flex items-center gap-2 px-1 font-semibold"><Network class="size-5 text-brand" />{#if !compact}网关运行台{/if}</div>
      {/snippet}
      {#snippet sidebar(compact)}
        {#each pages as item, i}
          <button type="button" class="nav-item" class:compact aria-label={item.name} aria-current={page === i ? 'page' : undefined}
            title={compact ? item.name : undefined} onclick={() => navigate(i)}>
            <item.icon class="size-4" />{#if !compact}{item.name}{/if}
          </button>
        {/each}
      {/snippet}
      {#snippet sidebarFooter(compact)}
        {#if !compact}<p class="p-4 text-xs text-muted-foreground">折叠导航　<kbd>⌘ / Ctrl + B</kbd></p>{/if}
      {/snippet}
      {#snippet headerLeading()}<span class="hidden text-xs text-muted-foreground sm:block">华东集群 / {pages[page].name}</span>{/snippet}
      {#snippet headerTrailing()}
        <div class="flex items-center gap-2">
          <Select.Root type="single" bind:value={palette}>
            <Select.Trigger aria-label="强调色" class="h-11 w-auto gap-2 border-transparent bg-transparent px-2 text-xs shadow-none md:h-7">
              <span class="size-3 rounded-full bg-brand"></span>{PALETTES.find(p => p.id === palette)?.labelZh}
            </Select.Trigger>
            <Select.Content>
              {#each PALETTES as p}
                <Select.Item value={p.id} label={p.labelZh}><span class="size-3 rounded-full" style:background={dark ? p.dark : p.light}></span>{p.labelZh}</Select.Item>
              {/each}
            </Select.Content>
          </Select.Root>
          <Button type="button" variant="ghost" size="xs" class="h-11 md:h-7" onclick={() => surface = 1 - surface}>{SURFACES[surface].labelZh}</Button>
          <Button type="button" variant="ghost" size="icon-xs" class="size-11 md:size-7" aria-label={dark ? '浅色' : '深色'} onclick={() => dark = !dark}>
            {#if dark}<Sun />{:else}<Moon />{/if}
          </Button>
          <span class="flex h-7 items-center gap-2 border-l px-2 text-xs text-success"><span class="size-2 rounded-full bg-success"></span><span class="hidden min-[360px]:inline">在线</span></span>
        </div>
      {/snippet}
      {#if page === 2}<Nodes bind:mode />{:else}<View />{/if}
    </AppShell>
  {/if}
</Tooltip.Provider>
