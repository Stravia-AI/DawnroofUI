<script lang="ts">
import { tick } from 'svelte'
import { AppShell, PALETTES, SURFACES, resolvePalette, resolveSurface, consumeCompositionKey } from '../src'
import * as Select from '../src/ui/select'
import * as Tooltip from '../src/ui/tooltip'
import * as Command from '../src/ui/command'
import { Button } from '../src/ui/button'
import Moon from '@lucide/svelte/icons/moon'
import Sun from '@lucide/svelte/icons/sun'
import Search from '@lucide/svelte/icons/search'
import House from '@lucide/svelte/icons/house'
import Home from './Home.svelte'
import Tokens from './Tokens.svelte'
import Overview from './Overview.svelte'
import Logs from './Logs.svelte'
import Preferences from './Preferences.svelte'
import Nodes from './Nodes.svelte'
import Document from './Document.svelte'
import { docs, groups } from './docs'

const pages = [
  { zh: '概览', href: '#/', name: 'Home', group: '指南' },
  { zh: '设计令牌', href: '#/tokens', name: 'Tokens', group: '指南' },
  { zh: '运行总览', href: '#/examples/overview', name: 'Overview', group: '综合样例' },
  { zh: '观测与日志', href: '#/examples/logs', name: 'Logs', group: '综合样例' },
  { zh: '网关节点', href: '#/examples/nodes', name: 'Nodes', group: '综合样例' },
  { zh: '系统设置', href: '#/examples/settings', name: 'Settings', group: '综合样例' },
  ...docs,
]
const navigation = ['指南', '综合样例', ...groups].map(group => ({ group, links: pages.filter(p => p.group === group) }))
const params = new URLSearchParams(location.search)
const sample = docs.find(d => d.id === params.get('sample'))
let hash = $state(location.hash || '#/')
let drawerOpen = $state(false)
let search = $state(false)
let composing = false
let dark = $state(params.get('dark') === '1')
let palette = $state<string>(resolvePalette(params.get('palette')))
let surface = $state<string>(resolveSurface(params.get('surface')))
let mode = $state<'workspace' | 'table' | 'reading' | 'split' | 'standalone'>('workspace')
const page = $derived(pages.find(p => p.href === hash) ?? pages[0])
const doc = $derived(docs.find(d => d.href === hash))
$effect(() => {
  const root = document.documentElement
  root.classList.toggle('dark', dark)
  root.dataset.palette = palette
  root.dataset.surface = surface
})
function navigate() {
  if (!location.hash || location.hash.startsWith('#/')) {
    hash = location.hash || '#/'
    mode = 'workspace'
    document.getElementById('content')?.scrollTo(0, 0)
  }
}
function rank(path: string, search: string, keywords: string[] = []) {
  const query = search.trim().toLowerCase()
  if (!query) return 1
  const fields = [...keywords, path].map(field => field.toLowerCase())
  if (fields.includes(query)) return 1
  if (fields.some(field => field.startsWith(query))) return 0.8
  return query.split(/\s+/).every(term => fields.some(field => field.includes(term))) ? 0.5 : 0
}
let focusContent = false
function selectPage(href: string) {
  if (composing) return
  focusContent = true
  search = false
  location.hash = href
}
async function afterSearch(open: boolean) {
  if (open || !focusContent) return
  focusContent = false
  await tick()
  document.getElementById('content')?.focus({ preventScroll: true })
}
function shortcut(event: KeyboardEvent) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !event.repeat && !sample && !consumeCompositionKey(event, composing)) {
    event.preventDefault()
    drawerOpen = false
    search = true
  }
}
</script>
<svelte:head><title>{sample?.zh ?? page.zh} · 檐影 Dawnroof UI</title></svelte:head>
<svelte:window onhashchange={navigate} onkeydown={shortcut} oncompositionstart={() => composing = true} oncompositionend={() => composing = false} />
<Tooltip.Provider>
  {#if sample}
    {#if sample.full}<sample.View />{:else}<div class="sample"><sample.View /></div>{/if}
  {:else if mode === 'standalone'}
    <Nodes bind:mode />
  {:else}
    <AppShell bind:drawerOpen mainId="content">
      {#snippet brand(compact)}
        <a href="#/" class="flex items-center gap-2 px-1 font-semibold" aria-label="檐影首页" onclick={() => drawerOpen = false}><House class="size-5 text-brand" />{#if !compact}檐影 <span class="font-normal text-muted-foreground">Dawnroof UI</span>{/if}</a>
      {/snippet}
      {#snippet sidebar(compact)}
        {#each navigation as section}
          {#if !compact}<h2 class="px-3 pt-5 pb-1 text-xs text-muted-foreground first:pt-0">{section.group}</h2>{/if}
          {#each section.links as link}
            <a class="nav-item" class:compact title={link.zh} aria-label={link.zh} aria-current={page.href === link.href ? 'page' : undefined} href={link.href} onclick={() => drawerOpen = false}>
              {#if compact}{link.zh.slice(0, 1)}{:else}{link.zh}<small class="ml-auto max-w-[60%] truncate text-muted-foreground">{link.name}</small>{/if}
            </a>
          {/each}
        {/each}
      {/snippet}
      {#snippet headerLeading()}<span class="hidden text-xs text-muted-foreground lg:block">{page.group}　/　{page.zh}</span>{/snippet}
      {#snippet headerTrailing()}
        <div class="controls flex items-center gap-1">
          <Button aria-label="搜索组件" variant="ghost" size="xs" class="h-11 min-w-11 md:h-7" onclick={() => search = true}><Search /><span class="hidden sm:inline">搜索组件　⌘K</span></Button>
          <Select.Root type="single" bind:value={palette}>
            <Select.Trigger aria-label="强调色" class="h-11 w-auto gap-2 border-transparent bg-transparent px-2 text-xs shadow-none md:h-7">
              <span class="size-3 rounded-full bg-brand"></span>{PALETTES.find(p => p.id === palette)?.labelZh}
            </Select.Trigger>
            <Select.Content>
              {#each PALETTES as p}
                <Select.Item value={p.id} label={p.labelZh}><span class="swatch size-3 rounded-full bg-brand" data-palette={p.id}></span>{p.labelZh} {p.id}</Select.Item>
              {/each}
            </Select.Content>
          </Select.Root>
          <Button variant="ghost" size="xs" class="h-11 min-w-11 md:h-7" onclick={() => surface = surface === 'slate' ? 'mineral' : 'slate'}>{SURFACES.find(s => s.id === surface)?.labelZh}</Button>
          <Button variant="ghost" size="icon-xs" class="size-11 md:size-7" aria-label={dark ? '浅色' : '深色'} onclick={() => dark = !dark}>
            {#if dark}<Sun />{:else}<Moon />{/if}
          </Button>
        </div>
      {/snippet}
      {#key hash}
        {#if doc}<Document {doc} {palette} {surface} {dark} />
        {:else if hash === '#/tokens'}<Tokens bind:palette bind:surface {dark} />
        {:else if hash === '#/examples/overview'}<Overview />
        {:else if hash === '#/examples/logs'}<Logs />
        {:else if hash === '#/examples/settings'}<Preferences />
        {:else if hash === '#/examples/nodes'}<Nodes bind:mode />
        {:else}<Home />{/if}
      {/key}
    </AppShell>
  {/if}
  {#if !sample}
    <Command.Dialog bind:open={search} onOpenChangeComplete={afterSearch} filter={rank} title="搜索组件" description="按分类、名称或导出路径查找" class="top-[15%]!">
      <Command.Input placeholder="搜索组件、分类或导出路径" onkeydown={e => consumeCompositionKey(e, composing)} />
      <Command.List>
        <Command.Empty>没有匹配的页面</Command.Empty>
        {#each pages as item}
          <Command.Item value={item.href} keywords={[item.zh, item.name, item.group, ...('statement' in item ? [item.statement, item.description, item.keywords ?? ''] : [])]} onSelect={() => selectPage(item.href)}>
            {item.zh} <span class="text-muted-foreground">{item.name}</span><small class="ml-auto">{item.group}</small>
          </Command.Item>
        {/each}
      </Command.List>
    </Command.Dialog>
  {/if}
</Tooltip.Provider>
