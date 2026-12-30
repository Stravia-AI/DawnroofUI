<script lang="ts">
import { TopNavShell } from '@dawnroof/ui'
import Server from '@lucide/svelte/icons/server'
import Ethernet from '@lucide/svelte/icons/ethernet-port'
import HardDrive from '@lucide/svelte/icons/hard-drive'
import Power from '@lucide/svelte/icons/power'
import CircleCheck from '@lucide/svelte/icons/circle-check'
import Moon from '@lucide/svelte/icons/moon'
import Sun from '@lucide/svelte/icons/sun'

const modules = [
  { name: '网络', field: '主机名', value: 'nas-01', Icon: Ethernet, title: '网络接口', id: 'eth0',
    details: [['IPv4 地址', '192.168.1.24'], ['地址分配', 'DHCP'], ['协商速率', '2.5 Gbps']] },
  { name: '存储', field: '默认存储池', value: 'media-pool', Icon: HardDrive, title: '存储池', id: 'media-pool',
    details: [['可用容量', '1.84 TB'], ['文件系统', 'ZFS'], ['上次校验', '今天 04:00']] },
  { name: '启动', field: '启动卷', value: 'system', Icon: Power, title: '启动环境', id: 'system',
    details: [['启动模式', 'UEFI'], ['启动耗时', '18 秒'], ['恢复点', '昨天 22:00']] },
]
let current = $state('网络')
let cove = $state(false)
let remaining = $state(0)
$effect(() => {
  if (!remaining) return
  const timer = setTimeout(() => remaining--, 1000)
  return () => clearTimeout(timer)
})
</script>

<div class:cove>
  <TopNavShell busy={remaining > 0}>
    {#snippet brand()}<strong class="flex min-h-11 items-center gap-2 text-base tracking-tight"><Server class="size-5" />CoveOS</strong>{/snippet}
    {#snippet nav()}
      {#each modules as item (item.name)}
        <button type="button" class="px-5" aria-current={item.name === current ? 'page' : undefined} onclick={() => current = item.name}>{item.name}</button>
      {/each}
    {/snippet}
    {#snippet headerTrailing()}
      <button type="button" class="flex items-center gap-2 text-[13px]" aria-pressed={cove} onclick={() => cove = !cove}>
        {#if cove}<Sun class="size-4" />檐影默认{:else}<Moon class="size-4" />Cove 深海蓝{/if}
      </button>
    {/snippet}
    {#snippet identity()}
      <div class="flex items-center gap-2 text-[13px]">
        <span class="size-1.5 rounded-full bg-success"></span>nas-01.local
        <span class="ml-auto">管理员</span><span class="font-medium text-foreground">林舟</span>
      </div>
    {/snippet}
    {#snippet statusBanners()}
      {#if remaining}
        <div class="mt-3 flex items-center gap-3 rounded-lg bg-accent px-3">
          配置将在 {remaining} 秒后生效
          <button type="button" class="ml-auto min-h-11 font-medium" onclick={() => remaining = 0}>取消</button>
        </div>
      {/if}
    {/snippet}
    {#each modules as item (item.name)}
      <section hidden={current !== item.name}>
        <h1 class="mb-5 text-2xl font-semibold tracking-tight">{item.name}设置</h1>
        <div class="grid gap-4 md:grid-cols-2">
          <div class="flex flex-col rounded-xl border bg-card p-5 shadow-card">
            <h2 class="mb-5 flex items-center gap-2 font-semibold"><Server class="size-[18px] text-muted-foreground" />主机信息</h2>
            <label class="mb-4 text-[13px] text-muted-foreground">{item.field}<input class="mt-1.5 block min-h-11 w-full rounded-lg border bg-background/70 px-3 text-sm text-foreground" value={item.value} /></label>
            <div class="mb-5 flex justify-between text-[13px]"><span class="text-muted-foreground">系统版本</span><span>CoveOS 1.4.2</span></div>
            <button type="button" class="mt-auto min-h-11 self-start rounded-lg bg-primary px-5 font-medium text-primary-foreground" onclick={() => remaining = 60}>应用配置</button>
          </div>
          <div class="rounded-xl border bg-card p-5 shadow-card">
            <h2 class="mb-5 flex items-center gap-2 font-semibold"><item.Icon class="size-[18px] text-muted-foreground" />{item.title}</h2>
            <div class="mb-4 flex min-h-11 items-center justify-between rounded-lg bg-muted/70 px-3 font-medium">
              {item.id}<span class="flex items-center gap-1.5 text-xs text-success"><CircleCheck class="size-4" />运行正常</span>
            </div>
            <dl class="grid grid-cols-[auto_1fr] gap-y-4 text-[13px]">
              {#each item.details as [label, value] (label)}<dt class="text-muted-foreground">{label}</dt><dd class="text-right">{value}</dd>{/each}
            </dl>
          </div>
        </div>
      </section>
    {/each}
  </TopNavShell>
</div>

<style>
.cove {
  --shell-topbar-bg: #102f43;
  --shell-topbar-fg: white;
  --shell-topbar-border: #102f43;
  --shell-topbar-accent: #77efc8;
  --primary: #102f43;
  --primary-foreground: #77efc8;
}
:global(.dark) .cove { --primary: #77efc8; --primary-foreground: #102f43; }
</style>
