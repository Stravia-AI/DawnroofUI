<script lang="ts">
import { ExplorerShell, ShellEmbedHost } from '@dawnroof/ui'
import { MediaQuery } from 'svelte/reactivity'
import Folder from '@lucide/svelte/icons/folder'
import Database from '@lucide/svelte/icons/database'
import Images from '@lucide/svelte/icons/images'
import Archive from '@lucide/svelte/icons/archive'
import House from '@lucide/svelte/icons/house'
import ChevronDown from '@lucide/svelte/icons/chevron-down'
import ChevronRight from '@lucide/svelte/icons/chevron-right'
import History from '@lucide/svelte/icons/history'
import ShieldCheck from '@lucide/svelte/icons/shield-check'
import Lock from '@lucide/svelte/icons/lock-keyhole'

const datasets = [
  { name: 'photos', Icon: Images, files: [
    { name: '家庭相册', size: '326 GB', count: '8,246', date: '今天 10:32' },
    { name: '相机导入', size: '248 GB', count: '3,107', date: '今天 08:14' },
    { name: '旅行记录', size: '180 GB', count: '2,641', date: '昨天 18:55' },
    { name: '冲印精选', size: '92 GB', count: '916', date: '周一 12:16' },
  ] },
  { name: 'backups', Icon: Archive, files: [
    { name: '笔记本', size: '384 GB', count: '14', date: '今天 09:00' },
    { name: '工作站', size: '912 GB', count: '28', date: '昨天 22:00' },
  ] },
  { name: 'homeflow-data', Icon: House, files: [
    { name: '录像', size: '24 GB', count: '288', date: '今天 10:00' },
    { name: '传感器记录', size: '2 GB', count: '45', date: '今天 09:55' },
  ] },
]
let dataset = $state.raw(datasets[0])
let selected = $state.raw(datasets[0].files[0])
// 在文档的窄预览中先显示目录，而不是自动打开覆盖内容的抽屉。
const widePreview = new MediaQuery('(min-width: 54rem)')
let inspectorOpen = $derived(widePreview.current)
let sidebarOpen = $state(false)
let narrow = $state(false)
let embedded = $state(false)
let busy = $state(false)
</script>

<div class={['flex h-dvh flex-col', narrow && 'bg-sidebar']}>
  {#if narrow}
    <div class="flex min-h-11 items-center justify-between px-4">
      <strong>NAS 控制台</strong>
      <button type="button" class="min-h-11 text-brand" onclick={() => narrow = false}>恢复宽屏</button>
    </div>
  {/if}
  <div class={['mx-auto min-h-0 w-full flex-1', narrow && 'max-w-[390px] overflow-clip rounded-t-xl border']}>
    <ShellEmbedHost scopeOverlays>
      <ExplorerShell embedded={embedded ? undefined : false} sidebarWidth="13.5rem" bind:inspectorOpen bind:sidebarOpen keepAlive {busy} inspectorLabel="数据集详情">
        {#snippet headerLeading()}
          <div class="flex min-w-0 items-center gap-2 text-[13px]">
            <span class="text-muted-foreground">media-pool</span><ChevronRight class="size-3.5 shrink-0 text-muted-foreground" /><strong class="truncate">{dataset.name}</strong>
          </div>
        {/snippet}
        {#snippet headerTrailing()}
          <div class="flex items-center gap-3 text-xs text-muted-foreground">
            {#if !narrow}
              <button type="button" class="hidden h-8 hover:text-foreground sm:block" onclick={() => { narrow = true; embedded = true; inspectorOpen = false }}>窄窗格</button>
              <button type="button" class="hidden h-8 hover:text-foreground sm:block" onclick={() => embedded = !embedded}>{embedded ? '独立预览' : '内嵌预览'}</button>
            {/if}
            <button type="button" aria-label="锁定操作" aria-pressed={busy} class="grid size-8 place-items-center rounded-md hover:bg-accent aria-pressed:bg-accent aria-pressed:text-brand" onclick={() => busy = !busy}><Lock class="size-4" /></button>
          </div>
        {/snippet}
        {#snippet statusBanners()}
          {#if busy}<div role="status" class="bg-muted px-4 py-2 text-sm">正在校验数据，内容暂时只读。</div>{/if}
        {/snippet}
        {#snippet sidebar()}
          <h2 class="mb-1 flex min-h-9 items-center gap-2 px-2 text-[13px] font-semibold"><ChevronDown class="size-3" /><Database class="size-4" />media-pool</h2>
          {#each datasets as item (item.name)}
            <button type="button" aria-current={item === dataset ? 'page' : undefined}
              class="flex min-h-9 items-center gap-2.5 rounded-md pl-7 text-[13px] hover:bg-accent aria-[current=page]:bg-sidebar-accent aria-[current=page]:font-medium aria-[current=page]:text-brand"
              onclick={() => { dataset = item; selected = item.files[0]; sidebarOpen = false }}>
              <item.Icon class="size-4" />{item.name}
            </button>
          {/each}
          <div class="mt-auto p-3 text-xs text-muted-foreground">
            <div class="mb-2 flex justify-between"><span>存储池容量</span><span>54%</span></div>
            <div class="mb-2 h-1.5 rounded-full bg-foreground/10"><div class="h-full w-[54%] rounded-full bg-brand"></div></div>
            2.16 TB / 4 TB
          </div>
        {/snippet}
        {#snippet inspector()}
          <section class="p-5 text-[13px]">
            <div class="mb-5 flex items-center gap-3">
              <span class="grid size-11 place-items-center rounded-xl bg-brand-soft text-brand"><Folder class="size-6" /></span>
              <div><h2 class="text-base font-semibold">{selected.name}</h2><span class="text-xs text-muted-foreground">文件夹</span></div>
            </div>
            <dl class="grid grid-cols-[auto_1fr] gap-y-3 [&_dd]:text-right [&_dt]:text-muted-foreground">
              <dt>占用空间</dt><dd>{selected.size}</dd><dt>项目数量</dt><dd>{selected.count}</dd>
              <dt>修改时间</dt><dd>{selected.date}</dd><dt>所属数据集</dt><dd>{dataset.name}</dd>
            </dl>
            <h3 class="mt-6 mb-3 flex items-center gap-2 border-t border-border/70 pt-5 font-semibold"><History class="size-4" />快照保护</h3>
            <dl class="grid grid-cols-[auto_1fr] gap-y-3 [&_dd]:text-right [&_dt]:text-muted-foreground">
              <dt>最近快照</dt><dd>今天 04:00</dd><dt>保留时间</dt><dd>30 天</dd>
            </dl>
            <label class="mt-6 block font-medium">备注<input class="mt-2 block w-full rounded-lg border bg-background/70 px-3 py-2 font-normal" placeholder="添加文件夹备注" /></label>
          </section>
        {/snippet}
        <section class="files p-5">
          <div class="mb-5 flex items-center gap-2"><h1 class="text-xl font-semibold tracking-tight">{dataset.name}</h1><span class="ml-auto flex items-center gap-1 text-xs text-success"><ShieldCheck class="size-4" />正常</span></div>
          <div class="row mb-1 px-3 py-2 text-xs text-muted-foreground"><span>名称</span><span>大小</span><span>修改时间</span></div>
          {#each dataset.files as file (file.name)}
            <button type="button" class="row w-full rounded-lg px-3 py-3 text-[13px] hover:bg-muted aria-pressed:bg-brand-soft"
              aria-pressed={selected === file} onclick={() => { selected = file; inspectorOpen = true }}>
              <span class="flex items-center gap-2 font-medium"><Folder class="size-[18px] fill-brand/10 text-brand" />{file.name}</span>
              <span>{file.size}</span><span class="text-muted-foreground">{file.date}</span>
            </button>
          {/each}
        </section>
      </ExplorerShell>
    </ShellEmbedHost>
  </div>
</div>

<style>
.row { display: grid; grid-template-columns: minmax(0, 1fr) 5rem 7rem; align-items: center; text-align: right; }
.row > :first-child { text-align: left; }
@container shell-content (width < 26rem) {
  .row { grid-template-columns: minmax(0, 1fr) 5rem; }
  .row > :last-child { display: none; }
}
</style>
