<script lang="ts">
import { ExplorerShell, ShellEmbedHost } from '@dawnroof/ui'
import Folder from '@lucide/svelte/icons/folder'
import Database from '@lucide/svelte/icons/database'

const datasets = [
  { name: 'photos', size: '846 GB', files: ['相机导入', '家庭相册', '精选'] },
  { name: 'backups', size: '1.3 TB', files: ['笔记本', '工作站'] },
  { name: 'homeflow-data', size: '26 GB', files: ['录像', '传感器记录'] },
]
let dataset = $state.raw(datasets[0])
let selected = $state(datasets[0].files[0])
let inspectorOpen = $state(true)
let sidebarOpen = $state(false)
let narrow = $state(false)
let embedded = $state(true)
</script>

<div class="flex h-dvh flex-col">
  <div class="flex min-h-11 items-center gap-4 border-b px-3">
    <strong>NAS</strong>
    <button type="button" class="ml-auto min-h-11 text-brand" onclick={() => { narrow = !narrow; embedded = true; inspectorOpen = false }}>{narrow ? '恢复宽屏' : '窄窗格'}</button>
    <button type="button" class="min-h-11 text-brand" onclick={() => { embedded = !embedded; narrow = false }}>{embedded ? '独立预览' : '内嵌预览'}</button>
  </div>
  <div class={['mx-auto min-h-0 w-full flex-1', narrow && 'max-w-[390px] border-x']}>
    <ShellEmbedHost scopeOverlays>
      <ExplorerShell embedded={embedded ? undefined : false} bind:inspectorOpen bind:sidebarOpen keepAlive inspectorLabel="数据集详情">
        {#snippet headerLeading()}<span class="truncate">media-pool / {dataset.name}</span>{/snippet}
        {#snippet sidebar()}
          <strong class="flex items-center gap-2 p-4"><Database class="size-4" />media-pool</strong>
          {#each datasets as item (item.name)}
            <button type="button" aria-current={item === dataset ? 'page' : undefined}
              class="flex min-h-11 items-center gap-2 pl-8 aria-[current=page]:bg-sidebar-accent aria-[current=page]:text-brand"
              onclick={() => { dataset = item; selected = item.files[0]; sidebarOpen = false }}>
              <Folder class="size-4" />{item.name}
            </button>
          {/each}
        {/snippet}
        {#snippet inspector()}
          <div class="space-y-4 p-5">
            <h2 class="text-lg font-semibold">{selected}</h2>
            <p>数据集占用　{dataset.size}</p>
            <p>最近快照　今天 04:00</p>
            <label>备注<input class="mt-2 block w-full rounded-md border p-2" placeholder="关闭后保留" /></label>
            <button type="button" class="min-h-11 text-brand" onclick={() => inspectorOpen = false}>收起详情</button>
          </div>
        {/snippet}
        <div class="p-5">
          <h1 class="mb-4 text-xl font-semibold">{dataset.name}</h1>
          {#each dataset.files as file (file)}
            <button type="button" class="flex w-full items-center gap-3 border-b p-3 aria-pressed:bg-muted"
              aria-pressed={selected === file} onclick={() => { selected = file; inspectorOpen = true }}>
              <Folder class="size-4 text-brand" />{file}
            </button>
          {/each}
        </div>
      </ExplorerShell>
    </ShellEmbedHost>
  </div>
</div>
