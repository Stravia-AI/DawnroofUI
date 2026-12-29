<script lang="ts">
import { SegmentedControl } from '@dawnroof/ui/ui/segmented-control'
let value = $state('list')
</script>

<SegmentedControl ariaLabel="视图" {value} onValueChange={v => value = v}
  options={[{ value: 'list', label: '列表' }, { value: 'grid', label: '网格' }]} />
