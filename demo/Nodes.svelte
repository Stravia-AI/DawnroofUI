<script lang="ts">
import { PageHeader, RoutePage } from '../src'
import { Button } from '../src/ui/button'
import { nodes } from './data'

const modes = [
  ['workspace', '工作区'], ['table', '表格'], ['reading', '阅读'], ['split', '分栏'], ['standalone', '独立页'],
] as const
let { mode = $bindable('workspace') }: { mode?: (typeof modes)[number][0] } = $props()
let inline = $state(true)
</script>

<RoutePage variant={mode}>
  <PageHeader title="网关节点" inlineActionsOnMobile={inline}>
    {#snippet actions()}
      <Button type="button" variant="outline" onclick={() => inline = !inline}>窄屏{inline ? '换行' : '同行'}</Button>
    {/snippet}
  </PageHeader>
  <div class="toolbar">
    {#each modes as [key, name]}
      <Button type="button" variant={mode === key ? 'default' : 'outline'}
        onclick={() => mode = key}>{name}</Button>
    {/each}
  </div>
  {#if mode === 'reading'}
    <article class="space-y-4 leading-7"><h2 class="route-section-title">华东集群巡检记录</h2>
      <p>本次巡检覆盖上海、杭州、南京、宁波和合肥的六个网关节点。上海一站出现间歇性超时，备用线路已接管部分流量。</p>
      <p>下一班请复核上海一站的回源耗时，确认峰值回落后再切回主线路。</p>
    </article>
  {:else if mode === 'table'}
    <div class="route-table-workspace overflow-auto">
      <table class="w-full text-left leading-10"><thead><tr><th>节点</th><th>线路</th><th>耗时</th></tr></thead>
        <tbody>{#each nodes as node, i}<tr class="border-t"><td>{node}</td><td>{i ? '主线' : '备用'}</td><td>{42 + i * 7} 毫秒</td></tr>{/each}</tbody>
      </table>
    </div>
  {:else}
    <div class="grid gap-x-8" class:split={mode === 'split'}>
      {#each nodes as node, i}<div class="event"><strong>{node}</strong><span class="ml-auto text-muted-foreground">{i ? '主线' : '备用'}</span><span class="text-success">在线</span></div>{/each}
    </div>
  {/if}
</RoutePage>

<style>
@container route-page (min-width: 68rem) { .split { grid-template-columns: 1fr 1fr; } }
</style>
