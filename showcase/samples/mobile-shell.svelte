<script lang="ts">
import { MobileShell, MobileAppBar, BottomNav, ShellEmbedHost } from '@dawnroof/ui'
import House from '@lucide/svelte/icons/house'
import Lamp from '@lucide/svelte/icons/lamp-desk'
import Bulb from '@lucide/svelte/icons/lightbulb'
import Grid from '@lucide/svelte/icons/layout-grid'
import Clock from '@lucide/svelte/icons/clock'
import Bell from '@lucide/svelte/icons/bell'
import ChevronRight from '@lucide/svelte/icons/chevron-right'
import Sun from '@lucide/svelte/icons/sun'
import Moon from '@lucide/svelte/icons/moon'
import Droplets from '@lucide/svelte/icons/droplets'
import Thermometer from '@lucide/svelte/icons/thermometer'

let current = $state('家庭')
let sheetOpen = $state(false)
let selected = $state(0)
let devices = $state([
  { name: '阅读灯', room: '客厅', Icon: Lamp, brightness: 65 },
  { name: '主灯', room: '客厅', Icon: Bulb, brightness: 40 },
  { name: '餐桌吊灯', room: '餐厅', Icon: Bulb, brightness: 0 },
  { name: '床头灯', room: '主卧', Icon: Moon, brightness: 28 },
  { name: '衣柜灯', room: '主卧', Icon: Bulb, brightness: 0 },
])
const device = $derived(devices[selected])
</script>

{#snippet home()}<House class="size-5" />{/snippet}
{#snippet grid()}<Grid class="size-5" />{/snippet}
{#snippet clock()}<Clock class="size-5" />{/snippet}
{#snippet bell()}<Bell class="size-5" />{/snippet}

<div class="mx-auto h-dvh max-w-[390px] border-x">
  <ShellEmbedHost scopeOverlays>
    <MobileShell bind:sheetOpen sheetTitle={device.name}>
      {#snippet header()}
        <MobileAppBar title={current} subtitle="云松公寓">
          {#snippet trailing()}<span class="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><span class="size-1.5 rounded-full bg-success"></span>已连接</span>{/snippet}
        </MobileAppBar>
      {/snippet}
      {#snippet bottomNav()}
        <BottomNav bind:current items={[
          { id: '家庭', label: '家庭', icon: home }, { id: '设备', label: '设备', icon: grid },
          { id: '定时', label: '定时', icon: clock }, { id: '消息', label: '消息', icon: bell, badge: current === '消息' ? undefined : 1 },
        ]} />
      {/snippet}
      {#snippet sheet()}
        <div class="tabular-nums">
          <label class="block">
            <span class="flex items-center text-muted-foreground"><Sun class="mr-2 size-4" />亮度<span class="ml-auto text-base font-semibold text-foreground">{device.brightness}%</span></span>
            <input class="block h-11 w-full accent-brand" type="range" bind:value={device.brightness} />
          </label>
          <div class="mt-1 mb-5 flex gap-2">
            {#each [0, 30, 65, 100] as level (level)}
              <button type="button" class="min-h-11 flex-1 rounded-xl bg-muted font-medium aria-pressed:bg-brand-soft aria-pressed:text-brand"
                aria-pressed={device.brightness === level} onclick={() => device.brightness = level}>{level ? `${level}%` : '关闭'}</button>
            {/each}
          </div>
          <button type="button" class="min-h-11 w-full rounded-xl bg-primary font-medium text-primary-foreground" onclick={() => sheetOpen = false}>完成</button>
        </div>
      {/snippet}
      <div class="space-y-5 p-4">
        {#if current === '家庭' || current === '设备'}
          {#if current === '家庭'}
            <div class="grid grid-cols-2 gap-3">
              {#each [{ Icon: Thermometer, label: '室内温度', value: '24.5 °C' }, { Icon: Droplets, label: '相对湿度', value: '52%' }] as stat (stat.label)}
                <div class="rounded-xl border bg-card p-4">
                  <p class="mb-2 flex items-center gap-1 text-xs text-muted-foreground"><stat.Icon class="size-4" />{stat.label}</p>
                  <p class="text-2xl font-semibold tracking-tight">{stat.value}</p>
                </div>
              {/each}
            </div>
          {/if}
          {#each (current === '家庭' ? ['常用设备'] : ['客厅', '餐厅', '主卧']) as room (room)}
            <section>
              <h2 class="mb-2 px-1 text-sm font-semibold">{room}</h2>
              <div class="divide-y divide-border/70 rounded-xl border border-border bg-card px-3.5">
                {#each devices as item, i (item.name)}
                  {#if current === '家庭' ? i < 3 : item.room === room}
                    <button type="button" class="flex min-h-16 w-full items-center gap-3 py-3 text-left" onclick={() => { selected = i; sheetOpen = true }}>
                      <span class={['grid size-10 place-items-center rounded-xl', item.brightness ? 'bg-brand-soft text-brand' : 'bg-muted text-muted-foreground']}><item.Icon class="size-5" /></span>
                      <span class="font-medium">{item.name}<small class="mt-0.5 block text-xs font-normal text-muted-foreground">{current === '家庭' ? item.room : item.brightness ? '暖白光' : '待机'}</small></span>
                      <span class="ml-auto text-[13px] text-muted-foreground tabular-nums">{item.brightness ? `${item.brightness}%` : '关闭'}</span><ChevronRight class="size-4 text-muted-foreground/60" />
                    </button>
                  {/if}
                {/each}
              </div>
            </section>
          {/each}
        {:else if current === '定时'}
          <p class="rounded-xl border bg-card p-4">每天 22:30　关闭客厅灯光</p>
        {:else}<p class="rounded-xl border bg-card p-4">08:15　客厅网关已恢复连接</p>{/if}
      </div>
    </MobileShell>
  </ShellEmbedHost>
</div>
