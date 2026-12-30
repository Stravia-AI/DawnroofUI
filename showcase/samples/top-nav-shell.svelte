<script lang="ts">
import { TopNavShell } from '@dawnroof/ui'
import Server from '@lucide/svelte/icons/server'

const modules = [
  { name: '网络', field: '主机名', value: 'nas-01' },
  { name: '存储', field: '默认存储池', value: 'media-pool' },
  { name: '启动', field: '启动卷', value: 'system' },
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
    {#snippet brand()}<strong class="flex min-h-11 items-center gap-2"><Server class="size-5" />CoveOS</strong>{/snippet}
    {#snippet nav()}
      {#each modules as item (item.name)}
        <button type="button" class="px-4" aria-current={item.name === current ? 'page' : undefined} onclick={() => current = item.name}>{item.name}</button>
      {/each}
    {/snippet}
    {#snippet headerTrailing()}
      <button type="button" aria-pressed={cove} onclick={() => cove = !cove}>{cove ? '檐影默认' : 'Cove 深海蓝'}</button>
    {/snippet}
    {#snippet identity()}
      <div class="flex items-center justify-between border-b py-4 text-sm text-muted-foreground">
        <span>nas-01.local</span><span>管理员　林舟</span>
      </div>
    {/snippet}
    {#snippet statusBanners()}
      {#if remaining}
        <div class="mt-4 flex items-center gap-3 rounded-lg bg-muted px-3">
          配置将在 {remaining} 秒后生效
          <button type="button" class="ml-auto min-h-11 text-brand" onclick={() => remaining = 0}>取消</button>
        </div>
      {/if}
    {/snippet}
    {#each modules as item (item.name)}
      <section hidden={current !== item.name} class="max-w-lg">
        <h1 class="mb-5 text-xl font-semibold">{item.name}设置</h1>
        <label>{item.field}<input class="mt-2 block min-h-11 w-full rounded-md border bg-card px-3" value={item.value} /></label>
        <button type="button" class="mt-5 min-h-11 rounded-md bg-brand px-4 text-brand-foreground" onclick={() => remaining = 60}>应用配置</button>
      </section>
    {/each}
  </TopNavShell>
</div>

<style>
.cove {
  --shell-topbar-bg: #102f43;
  --shell-topbar-fg: white;
  --shell-topbar-border: #102f43;
  --shell-topbar-active: #77efc8;
}
</style>
