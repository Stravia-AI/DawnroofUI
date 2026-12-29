<script lang="ts">
import { SearchCombobox } from '@dawnroof/ui'
const options = [{ value: 'east', label: '上海', keywords: ['sh'] },
  { value: 'west', label: '成都' }, { value: 'south', label: '广州' }]
let value = $state('east')
let values = $state(['south'])
</script>

<SearchCombobox {options} aria-label="主站" placeholder="选择主站" clearable bind:value />
<SearchCombobox {options} aria-label="备用站" placeholder="选择备用站" multiple bind:values />
