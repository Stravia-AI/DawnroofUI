<script lang="ts">
import { PageHeader, RoutePage, RouteTabs, SplitInspector } from '../src'
import { Button } from '../src/ui/button'
import { events, tabs } from './data'

const groups = tabs(['全部', '异常', '提醒'])
let current = $state('0')
let open = $state(false)
let selected = $state(events[0])
let trigger: HTMLElement
let width = $state(0)
let stacked = $state(false)
let commits = $state(0)
</script>

<RoutePage variant="canvas" gap="compact" tabbed>
  <PageHeader title="观测与日志">
    {#snippet actions()}
      <output class="text-sm text-muted-foreground tabular-nums">{stacked ? '抽屉' : '并排'}　当前宽度 {width} px　提交 {commits} 次</output>
    {/snippet}
  </PageHeader>
  <RouteTabs items={groups} {current} variant="pill" ariaLabel="日志级别"
    onnavigate={(item, event) => { event.preventDefault(); current = item.id; open = false }} />
  <SplitInspector label="事件详情" bind:open returnFocusTo={() => trigger} onwidthcommit={() => commits++}
    onlayout={(w, mode) => { width = w; stacked = mode }}>
    {#each events.filter(row => current === '0' || row.level === groups[Number(current)].label) as row}
      <button type="button" class="event" aria-pressed={open && selected === row}
        onclick={(event) => { trigger = event.currentTarget; selected = row; open = true }}>
        <time>{row.time}</time>
        <span class="min-w-0"><span class="block font-medium">{row.message}</span><span class="text-xs text-muted-foreground">{row.node}</span></span>
        <span class="ml-auto shrink-0 text-xs" class:text-destructive={row.level === '异常'} class:text-warning={row.level === '提醒'}>{row.level}</span>
      </button>
    {/each}
    {#snippet inspector()}
      <section class="space-y-6 px-6 py-4">
        <div class="toolbar"><h2 class="route-section-title mr-auto">{selected.message}</h2>
          {#if !stacked}<Button type="button" variant="outline" onclick={() => open = false}>关闭</Button>{/if}
        </div>
        <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-4 border-y py-4 tabular-nums">
          <dt>发生时间</dt><dd>今天 {selected.time}</dd>
          <dt>来源</dt><dd>{selected.node}</dd>
          <dt>耗时</dt><dd>{selected.latency} 毫秒</dd>
          <dt>状态</dt><dd>{selected.level}</dd>
        </dl>
        <p>{selected.level === '异常' ? '上游未在 3 秒内响应，请检查回源线路。' : '事件已记录到节点运行日志。'}</p>
        {#if !stacked}<p class="text-xs text-muted-foreground">拖动左侧分隔线，或聚焦后按左右方向键。按住 Shift 可加速，Home 和 End 跳到两端。</p>{/if}
      </section>
    {/snippet}
  </SplitInspector>
</RoutePage>
