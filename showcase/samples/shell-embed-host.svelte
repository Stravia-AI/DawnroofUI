<script lang="ts">
import { ShellEmbedHost, AppShell } from '@dawnroof/ui'
import HomeFlow from './app-shell.svelte'
import Server from '@lucide/svelte/icons/server'
import HardDrive from '@lucide/svelte/icons/hard-drive'
import Folder from '@lucide/svelte/icons/folder'
import House from '@lucide/svelte/icons/house'
import ChevronRight from '@lucide/svelte/icons/chevron-right'

const modes = ['独立', 'none', 'rail', 'tabs'] as const
let mode = $state<typeof modes[number]>('tabs')
let busy = $state(false)
</script>

<div class="nas">
  <AppShell navLabel="NAS 导航">
    {#snippet brand(compact)}
      <div class="flex items-center gap-2 px-1"><Server class="size-5 text-brand" />{#if !compact}<strong>NAS 控制台</strong>{/if}</div>
    {/snippet}
    {#snippet sidebar(compact)}
      {#each [{name: '存储池', Icon: HardDrive}, {name: '共享目录', Icon: Folder}, {name: 'HomeFlow', Icon: House}] as item (item.name)}
        <div title={item.name} class={['mb-1 flex items-center gap-2.5 rounded-md px-2 py-2', item.name === 'HomeFlow' && 'bg-sidebar-accent font-medium text-brand']}>
          <item.Icon class="size-[18px]" />{#if !compact}{item.name}{/if}
        </div>
      {/each}
    {/snippet}
    {#snippet headerLeading()}
      <span class="hidden items-center gap-2 text-xs text-muted-foreground md:flex">应用<ChevronRight class="size-3" />HomeFlow</span>
    {/snippet}
    {#snippet headerTrailing()}
      <div class="flex items-center gap-2 text-xs">
        <div class="flex rounded-lg bg-background/60 p-0.5">
          {#each modes as value (value)}
            <button type="button" class="h-7 rounded-md px-2 text-muted-foreground aria-pressed:bg-card aria-pressed:font-medium aria-pressed:text-foreground aria-pressed:shadow-sm"
              aria-pressed={mode === value} onclick={() => mode = value}>{value}</button>
          {/each}
        </div>
        <button type="button" class="h-8 px-1 font-medium text-brand" onclick={() => busy = !busy}>{busy ? '解除锁定' : '模拟长任务'}</button>
      </div>
    {/snippet}
    <ShellEmbedHost><HomeFlow {mode} {busy} /></ShellEmbedHost>
  </AppShell>
</div>

<style>
/* 让应用窗格接管整个工作区，页面边距只由内部应用提供。 */
.nas :global(.shell-content:has(> .shell-embed-host)) { height: 100%; padding: 0; }
</style>
