<script lang="ts">
import { ShellEmbedHost, AppShell } from '@dawnroof/ui'
import House from '@lucide/svelte/icons/house'
import Clock from '@lucide/svelte/icons/clock'
import Server from '@lucide/svelte/icons/server'

const modes = ['独立', 'none', 'rail', 'tabs'] as const
let mode = $state<typeof modes[number]>('none')
let busy = $state(false)
let page = $state('设备')
let collapsed = $state(false)
</script>

<AppShell navLabel="NAS 导航">
  {#snippet brand(compact)}<Server class="size-5 text-brand" />{#if !compact}<strong>NAS 控制台</strong>{/if}{/snippet}
  {#snippet sidebar(compact)}
    {#each ['存储池', '共享目录', 'HomeFlow'] as name (name)}
      <div class={['rounded-md p-2', name === 'HomeFlow' && 'bg-sidebar-accent text-brand']}>{compact ? name[0] : name}</div>
    {/each}
  {/snippet}
  {#snippet headerLeading()}应用 / HomeFlow{/snippet}
  {#snippet headerTrailing()}<span class="text-xs text-muted-foreground">NAS-01</span>{/snippet}
  <div class="mb-3 flex flex-wrap items-center gap-1 border-b pb-3">
    {#each modes as value (value)}
      <button type="button" class="min-h-9 rounded-md px-3 aria-pressed:bg-brand aria-pressed:text-brand-foreground"
        aria-pressed={mode === value} onclick={() => mode = value}>{value}</button>
    {/each}
    <button type="button" class="ml-auto min-h-9 rounded-md border px-3" onclick={() => busy = !busy}>{busy ? '解除锁定' : '模拟长任务'}</button>
  </div>
  <div class="relative min-h-72 flex-1">
    <div class="absolute inset-0">
      <ShellEmbedHost>
        <AppShell embedded={mode === '独立' ? false : undefined} embeddedNav={mode === '独立' ? 'none' : mode} bind:collapsed {busy} navLabel="HomeFlow 导航">
          {#snippet brand()}<strong>HomeFlow</strong>{/snippet}
          {#snippet headerLeading()}家庭控制中心{/snippet}
          {#snippet sidebar(compact)}
            {#each [{ name: '设备', Icon: House }, { name: '定时', Icon: Clock }] as item (item.name)}
              <button type="button" title={item.name} aria-label={item.name} aria-current={page === item.name ? 'page' : undefined}
                class="flex items-center gap-2 rounded-md px-2" onclick={() => page = item.name}>
                <item.Icon class="size-5" />{#if !compact}{item.name}{/if}
              </button>
            {/each}
          {/snippet}
          {#snippet statusBanners()}
            {#if busy}<p role="status" class="mb-4 rounded-md bg-muted p-3">正在同步设备，操作已锁定。</p>{/if}
          {/snippet}
          <h1 class="mb-4 text-xl font-semibold">客厅{page}</h1>
          {#each ['阅读灯', '新风机', '窗帘'] as device, i (device)}
            <label class="flex items-center border-b py-4">{device}
              {#if page === '设备'}<input class="ml-auto size-5 accent-brand" type="checkbox" checked={i !== 1} />
              {:else}<span class="ml-auto tabular-nums">0{7 + i}:30</span>{/if}
            </label>
          {/each}
        </AppShell>
      </ShellEmbedHost>
    </div>
  </div>
</AppShell>
