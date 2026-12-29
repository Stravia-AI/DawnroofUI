<script lang="ts">
import SimpleDataTable from '@dawnroof/ui/components/simple-data-table'
import * as Table from '@dawnroof/ui/ui/table'
</script>

<SimpleDataTable label="站点" items={['上海', '杭州']} key={item => item}>
  {#snippet header()}<Table.Head>站点</Table.Head>{/snippet}
  {#snippet row(item)}<Table.Cell>{item}</Table.Cell>{/snippet}
  {#snippet compact(item)}站点：{item}{/snippet}
</SimpleDataTable>
