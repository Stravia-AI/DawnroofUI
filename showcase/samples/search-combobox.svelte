<script lang="ts">
import { SearchCombobox } from '@dawnroof/ui'
const labels = { search: '搜索站点', clear: '清空', empty: '没有匹配的站点' }
const options = [{ value: 'east', label: '上海', keywords: ['sh'] },
  { value: 'west', label: '成都' }, { value: 'south', label: '广州' }]
let value = $state('east')
let values = $state(['south'])
</script>

<SearchCombobox {options} {labels} aria-label="主站" placeholder="选择主站" clearable bind:value />
<SearchCombobox {options} {labels} formatSelectedCount={n => `已选 ${n} 项`}
  aria-label="备用站" placeholder="选择备用站" multiple bind:values />
