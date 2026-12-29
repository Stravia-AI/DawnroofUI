<script lang="ts">
import ResourceTableActions from '@dawnroof/ui/components/resource-table-actions'
import * as Table from '@dawnroof/ui/ui/data-table'
import { getDataTableLabels } from '@dawnroof/ui/utils/data-table-labels'

const data = [{ site: '上海', ms: 42 }, { site: '杭州', ms: 34 }, { site: '南京', ms: 37 }]
let controller = $state<Table.DataTableController<typeof data[number]>>()
const labels = getDataTableLabels({ columns: '显示列', sortAscending: col => `按${col}升序`,
  sortDescending: col => `按${col}降序`, clearSort: col => `取消${col}排序` })
</script>

<div class="flex flex-wrap gap-2">
  <ResourceTableActions {controller} columns="grid" labels={{ sort: '排序', columns: labels.columns }} />
</div>
<Table.DataTable bind:this={controller} ariaLabel="延迟排行" {data} {labels} sortMode="multiple"
  columns={[{ accessorKey: 'site', header: '站点', enableHiding: false }, { accessorKey: 'ms', header: '延迟 (ms)' }]} />
