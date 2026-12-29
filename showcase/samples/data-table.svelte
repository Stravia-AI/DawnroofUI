<script lang="ts">
import { DataTable } from '@dawnroof/ui/ui/data-table'
</script>

<DataTable ariaLabel="站点延迟" stripedRows
  labels={{
    sortAscending: column => `按${column}升序排列`, sortDescending: column => `按${column}降序排列`,
    clearSort: column => `取消${column}排序`, noResults: '暂无站点', loading: '正在加载',
  }}
  data={[{ site: '上海', ms: 42 }, { site: '杭州', ms: 34 }]}
  columns={[{ accessorKey: 'site', header: '站点' }, { accessorKey: 'ms', header: '耗时 (ms)' }]} />
