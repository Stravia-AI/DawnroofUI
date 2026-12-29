<script lang="ts">
import SimpleDataTable from '@dawnroof/ui/components/simple-data-table'
</script>

<SimpleDataTable label="站点" items={['上海', '杭州']} key={item => item}>
  {#snippet header()}<th>站点</th>{/snippet}
  {#snippet row(item)}<td>{item}</td>{/snippet}
  {#snippet compact(item)}站点：{item}{/snippet}
</SimpleDataTable>
