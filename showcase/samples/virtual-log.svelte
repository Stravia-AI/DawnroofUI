<script lang="ts">
import VirtualLog from '@dawnroof/ui/components/virtual-log'
import { Button } from '@dawnroof/ui/ui/button'
import { now } from '@dawnroof/ui/utils/clock'

let rows = $state.raw(Array.from({ length: 100 }, (_, i) => i + 1))
let log = $state<{ reveal(key: string): boolean }>()
</script>

<div class="flex flex-wrap items-center gap-2">
  <Button onclick={() => rows = [...rows, rows.length + 1]}>追加记录</Button>
  <Button variant="outline" onclick={() => log?.reveal('50')}>查看第 50 条</Button>
  <span class="font-technical text-sm">{new Date(now()).toLocaleTimeString('zh-CN')}</span>
</div>
<div class="h-56 rounded-md border">
  <VirtualLog bind:this={log} {rows} rowKey={String} estimateSize={() => 28} activityKey={rows.length}
    label="同步记录" labels={{ latest: '跳到最新记录' }}>
    {#snippet row(n)}
      <p class="flex h-7 items-center gap-3 px-3 text-sm"><span class="font-technical text-muted-foreground">#{n}</span>已同步第 {n} 批数据</p>
    {/snippet}
  </VirtualLog>
</div>
