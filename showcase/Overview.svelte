<script lang="ts">
import { PageHeader, RoutePage, RouteTabs, MetricStrip, formatMetric, type MetricItem } from '../src'
import { Switch } from '../src/ui/switch'
import { Button } from '../src/ui/button'
import { events, tabs } from './data'

const categories = tabs(['流量概览', '请求质量', '节点负载', '缓存命中', '上游服务', '异常追踪'])
let current = $state('0')
let many = $state(true)
let count = $state(6)
let loading = $state(false)
const metrics: MetricItem[] = [
  { label: '请求总量', value: 126482, detail: '近 24 小时' },
  { label: '流量变化', value: -12.4, detail: '较昨日同期', id: 'change' },
  { label: '平均耗时', value: 0.85, detail: '单位：秒', tone: 'success' },
  { label: '排队请求', value: 42, detail: '阈值 50', tone: 'warning' },
  { label: '超时次数', value: 7, detail: '涉及 2 个节点', tone: 'error' },
  { label: '回源带宽', value: null, detail: '等待采样' },
]
const health: MetricItem[] = [
  { label: '在线节点', value: '6 / 6', tone: 'success' },
  { label: '重试率', value: '1.2%', tone: 'warning' },
  { label: '失败请求', value: 19, tone: 'error' },
  { label: '备用线路', value: null }, { label: '缓存命中率', value: '93.6%' }, { label: '长连接', value: 1827 },
]
const samples = $derived(Array.from({ length: 96 }, (_, i) => {
  const x = i + Number(current) * 9
  return 40 + 17 * Math.cos(x / 12) + 12 * Math.sin(x / 5) + 14 * Math.cos(x * 3) ** 2 + (x % 13 === 0 ? 22 : 0)
}))
</script>

<RoutePage tabbed>
  <PageHeader title="运行总览">
    {#snippet actions()}
      <Button type="button" variant="outline" onclick={() => { many = !many; current = '0' }}>切换为 {many ? 2 : 6} 页签</Button>
    {/snippet}
  </PageHeader>
  <RouteTabs sticky items={many ? categories : categories.slice(0, 2)} {current}
    onnavigate={(item, event) => { event.preventDefault(); current = item.id }} />
  <div class="space-y-4">
    <div class="toolbar">
      <h2 class="route-section-title mr-auto">核心指标</h2>
      <label class="toolbar text-muted-foreground">模拟加载中<Switch bind:checked={loading} aria-label="模拟加载中" /></label>
      <div class="flex gap-1">
        {#each [3, 4, 6] as n}
          <Button type="button" size="sm" variant={n === count ? 'default' : 'ghost'} aria-pressed={n === count} onclick={() => count = n}>{n} 项</Button>
        {/each}
      </div>
    </div>
    <MetricStrip ariaLabel="核心指标" items={metrics.slice(0, count)} {loading} hasDetail>
      {#snippet renderValue(item)}{formatMetric(item.value)}{item.id === 'change' ? '%' : ''}{/snippet}
    </MetricStrip>
  </div>
  <figure>
    <figcaption class="toolbar mb-4"><h2 class="route-section-title mr-auto">{categories[Number(current)].label}</h2><span class="text-xs text-muted-foreground">近 24 小时，每 15 分钟采样</span></figcaption>
    <svg viewBox="0 0 96 100" preserveAspectRatio="none" class="plot w-full" aria-hidden="true">
      {#each samples as sample, i}<rect x={i} y={100-sample} width="0.75" height={sample} />{/each}
    </svg>
    <div class="mt-2 flex justify-between text-xs text-muted-foreground tabular-nums">
      {#each ['昨日 15:00', '21:00', '03:00', '09:00', '今日 15:00'] as time}<span>{time}</span>{/each}
    </div>
  </figure>
  <MetricStrip ariaLabel="节点健康" surface="band" items={health.slice(0, count)} {loading} />
  <section><h2 class="route-section-title mb-2">近期事件</h2>
    {#each events.slice(0, 12) as event}
      <div class="event"><time>{event.time}</time><span>{event.node}</span><span class="ml-auto" class:text-destructive={event.level === '异常'}>{event.message}</span></div>
    {/each}
  </section>
</RoutePage>

<style>
.plot {
  display: flex; align-items: end; height: clamp(8rem, 20dvh, 14rem); gap: clamp(1px, .2vw, 3px);
  background: repeating-linear-gradient(to top, var(--border) 0 1px, transparent 1px 25%);
}
.plot rect { fill: var(--brand-mid); }
.plot rect:hover { fill: var(--brand); }
</style>
