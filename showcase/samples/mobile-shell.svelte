<script lang="ts">
import { MobileShell, MobileAppBar, BottomNav, ShellEmbedHost } from '@dawnroof/ui'
import House from '@lucide/svelte/icons/house'
import Lamp from '@lucide/svelte/icons/lamp'
import Clock from '@lucide/svelte/icons/clock'
import Bell from '@lucide/svelte/icons/bell'
import ChevronRight from '@lucide/svelte/icons/chevron-right'

let current = $state('家庭')
let sheetOpen = $state(false)
let selected = $state(0)
let devices = $state([
  { name: '阅读灯', room: '客厅', brightness: 65 },
  { name: '餐桌吊灯', room: '餐厅', brightness: 0 },
  { name: '床头灯', room: '主卧', brightness: 28 },
])
</script>

{#snippet home()}<House class="size-5" />{/snippet}
{#snippet lamp()}<Lamp class="size-5" />{/snippet}
{#snippet clock()}<Clock class="size-5" />{/snippet}
{#snippet bell()}<Bell class="size-5" />{/snippet}

<div class="mx-auto h-dvh max-w-[390px] border-x">
  <ShellEmbedHost scopeOverlays>
    <MobileShell bind:sheetOpen sheetTitle={devices[selected].name}>
      {#snippet header()}<MobileAppBar title={current} subtitle="HomeFlow · 云松公寓" />{/snippet}
      {#snippet bottomNav()}
        <BottomNav bind:current items={[
          { id: '家庭', label: '家庭', icon: home }, { id: '设备', label: '设备', icon: lamp },
          { id: '定时', label: '定时', icon: clock }, { id: '消息', label: '消息', icon: bell, badge: 1 },
        ]} />
      {/snippet}
      {#snippet sheet()}
        <label class="block py-3">亮度　{devices[selected].brightness}%
          <input class="block h-11 w-full accent-brand" type="range" bind:value={devices[selected].brightness} />
        </label>
        <button type="button" class="min-h-11 w-full rounded-md bg-brand text-brand-foreground" onclick={() => sheetOpen = false}>完成</button>
      {/snippet}
      <div class="p-4">
        {#if current === '家庭' || current === '设备'}
          {#if current === '家庭'}
            <p class="text-muted-foreground">室内温度</p><p class="mb-8 mt-1 text-4xl">24.5 °C</p>
          {/if}
          <h2 class="mb-2 font-semibold">{current === '家庭' ? '常用设备' : '全部灯具'}</h2>
          {#each devices as device, i (device.name)}
            <button type="button" class="flex w-full items-center gap-3 border-b py-4 text-left" onclick={() => { selected = i; sheetOpen = true }}>
              <Lamp class={device.brightness ? 'text-brand' : 'text-muted-foreground'} />
              <span>{device.name}<small class="block text-muted-foreground">{device.room}</small></span>
              <span class="ml-auto">{device.brightness ? `${device.brightness}%` : '关闭'}</span><ChevronRight class="size-4" />
            </button>
          {/each}
        {:else if current === '定时'}每天 22:30　关闭客厅灯光
        {:else}08:15　客厅网关已恢复连接{/if}
      </div>
    </MobileShell>
  </ShellEmbedHost>
</div>
