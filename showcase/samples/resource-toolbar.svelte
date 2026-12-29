<script lang="ts">
import ResourceToolbar from '@dawnroof/ui/components/resource-toolbar'
import * as Table from '@dawnroof/ui/ui/data-table'

const sites = [{ name: '杭州', state: '在线' }, { name: '上海', state: '维护' }, { name: '南京', state: '在线' }]
let table = $state<Table.DataTableController<typeof sites[number]>>()
let query = $state('')
let filters = $state<Record<string, string[]>>({})
const data = $derived(sites.filter(site => site.name.includes(query.trim()) &&
  (!filters.state?.length || filters.state.includes(site.state)) && (!filters.name?.length || filters.name.includes(site.name))))
</script>

<ResourceToolbar bind:query bind:filters {table} columns="grid" unifiedView count={data.length}
  groups={[
    { id: 'state', label: '状态', options: ['在线', '维护'].map(value => ({ value, label: value })) },
    { id: 'name', label: '站点', searchable: true, options: sites.map(site => ({ value: site.name, label: site.name })) },
  ]}
  labels={{ search: '搜索站点', clearSearch: '清空搜索', filter: '筛选', view: '视图', columns: '显示列', sort: '排序',
    reset: '重置', close: '关闭', viewResults: n => `查看 ${n} 条结果`, empty: '暂无匹配', selectedCount: n => `已选 ${n} 项` }} />
<Table.DataTable bind:this={table} {data} ariaLabel="站点状态" labels={{ noResults: '未找到站点',
  sortAscending: col => `按${col}升序`, sortDescending: col => `按${col}降序`, clearSort: col => `取消${col}排序` }}
  columns={[{ accessorKey: 'name', header: '站点', enableHiding: false }, { accessorKey: 'state', header: '状态' }]} />
