<script lang="ts">
import { DataTable } from '@dawnroof/ui/ui/data-table'
</script>

<DataTable ariaLabel="站点延迟" stripedRows
  data={[{ site: '上海', ms: 42 }, { site: '杭州', ms: 34 }]}
  columns={[{ accessorKey: 'site', header: '站点' }, { accessorKey: 'ms', header: '耗时 (ms)' }]} />
