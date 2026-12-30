<script lang="ts">
import { AppShell } from '@dawnroof/ui'
import { Switch } from '@dawnroof/ui/ui/switch'
import House from '@lucide/svelte/icons/house'
import Clock from '@lucide/svelte/icons/clock'
import Layers from '@lucide/svelte/icons/layers'
import Lamp from '@lucide/svelte/icons/lamp-desk'
import Fan from '@lucide/svelte/icons/fan'
import Blinds from '@lucide/svelte/icons/blinds'
import Moon from '@lucide/svelte/icons/moon'
import Sun from '@lucide/svelte/icons/sun'
import Thermometer from '@lucide/svelte/icons/thermometer'
import Droplets from '@lucide/svelte/icons/droplets'

let { mode = '独立', busy = false }: { mode?: '独立' | 'none' | 'rail' | 'tabs', busy?: boolean } = $props()
const pages = [{ name: '设备', Icon: House }, { name: '场景', Icon: Layers }, { name: '定时', Icon: Clock }]
let page = $state('设备')
let devices = $state([
  { name: '阅读灯', Icon: Lamp, on: true, detail: '暖白光 · 亮度 65%' },
  { name: '新风机', Icon: Fan, on: true, detail: '自动模式 · 低风速' },
  { name: '落地窗帘', Icon: Blinds, on: false, detail: '已完全打开' },
])
let schedules = $state([
  { name: '晨间通风', Icon: Sun, on: true, detail: '工作日 07:30' },
  { name: '睡前熄灯', Icon: Moon, on: false, detail: '每天 22:30' },
])
let scene = $state('阅读')
function setScene(name: string) {
  scene = name
  devices[0].on = name === '阅读'
  devices[1].on = name !== '离家'
  devices[2].on = name === '晨间'
}
</script>

<AppShell embedded={mode === '独立' ? false : undefined} embeddedNav={mode === '独立' ? 'none' : mode} {busy} navLabel="HomeFlow 导航">
  {#snippet brand(compact)}
    <div class="flex items-center gap-2 px-1"><House class="size-5 text-brand" />{#if !compact}<strong>HomeFlow</strong>{/if}</div>
  {/snippet}
  {#snippet headerLeading()}云松公寓{/snippet}
  {#snippet sidebar(compact)}
    {#each pages as item (item.name)}
      <button type="button" title={item.name} aria-label={item.name} aria-current={page === item.name ? 'page' : undefined}
        class={['flex items-center gap-2', mode === '独立' && 'w-full rounded-md px-2 hover:bg-accent']}
        onclick={() => page = item.name}>
        <item.Icon class="size-[18px]" />{#if !compact}{item.name}{/if}
      </button>
    {/each}
  {/snippet}
  {#snippet statusBanners()}
    {#if busy}<p role="status" class="mb-4 rounded-lg bg-accent px-4 py-3 text-brand">正在同步设备，操作已锁定。</p>{/if}
  {/snippet}
  <section class="mx-auto w-full max-w-3xl tabular-nums">
    <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-2xl font-semibold tracking-tight">客厅</h1>
        <p class="mt-1 flex items-center gap-2 text-sm text-muted-foreground"><span class="size-1.5 rounded-full bg-success"></span>3 台在线，{devices.filter(d => d.on).length} 台开启</p>
      </div>
      <div class="flex items-center gap-2 text-sm"><Thermometer class="size-4 text-muted-foreground" />24.5 °C <Droplets class="ml-3 size-4 text-muted-foreground" />52%</div>
    </div>
    {#if page !== '定时'}
      <h2 class="mb-2 font-medium">常用场景</h2>
      <div class="mb-6 grid grid-cols-3 gap-2">
        {#each [{name: '晨间', Icon: Sun}, {name: '阅读', Icon: Lamp}, {name: '离家', Icon: Moon}] as item (item.name)}
          <button type="button" class="flex min-h-14 items-center justify-center gap-2 rounded-xl border bg-card hover:bg-muted aria-pressed:border-brand/30 aria-pressed:bg-brand-soft aria-pressed:text-brand"
            aria-pressed={scene === item.name} onclick={() => setScene(item.name)}><item.Icon class="size-4" />{item.name}</button>
        {/each}
      </div>
    {/if}
    <h2 class="mb-2 font-medium">{page === '定时' ? '自动化' : page === '场景' ? `场景效果 · ${scene || '自定义'}` : '房间设备'}</h2>
    <div class="divide-y divide-border/70 rounded-xl border bg-card px-4">
      {#each page === '定时' ? schedules : devices as item (item.name)}
        <div class="flex items-center gap-3 py-3">
          <span class={['grid size-10 place-items-center rounded-xl', item.on ? 'bg-brand-soft text-brand' : 'bg-muted text-muted-foreground']}><item.Icon class="size-5" /></span>
          <div class="mr-auto"><p class="font-medium">{item.name}</p><p class="mt-0.5 text-xs text-muted-foreground">{item.on || page === '定时' ? item.detail : '已关闭'}</p></div>
          {#if page === '场景'}
            <span class="text-xs text-muted-foreground">{item.on ? '开启' : '关闭'}</span>
          {:else}
            <Switch aria-label={item.name} bind:checked={item.on} onCheckedChange={() => { if (page !== '定时') scene = '' }} />
          {/if}
        </div>
      {/each}
    </div>
  </section>
</AppShell>
