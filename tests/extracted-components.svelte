<script lang="ts">
import DateTimePicker from '../src/components/date-time-picker.svelte'
import StatsRange from '../src/components/stats-range.svelte'
import ResourceToolbar from '../src/components/resource-toolbar.svelte'
import ResourceTableActions from '../src/components/resource-table-actions.svelte'
import StatusIndicator from '../src/components/status-indicator.svelte'
import VirtualLog from '../src/components/virtual-log.svelte'
</script>

<DateTimePicker id="clock" type="time" seconds value="12:34:56" labels={{ time: '选时' }} />
<StatsRange range={{ startMs: 0, endMs: 21600000, live: false }} labels={{ older: '上一段', range: '选区间' }} />
<ResourceToolbar query="abc" labels={{ clearSearch: '清空搜索' }} groups={[{ id: 'id', label: '地区', options: [{ value: 'a', label: '北区' }] }]} filters={{ id: ['a'] }} />
<ResourceTableActions controller={undefined}><span>自定义操作</span></ResourceTableActions>
<StatusIndicator tone="warning" label="等待" pill shape="diamond" markOnly />
<VirtualLog rows={[1]} rowKey={String} label="未读记录" estimateSize={() => 30}>
  {#snippet row(n)}<p>记录 {n}</p>{/snippet}
</VirtualLog>
