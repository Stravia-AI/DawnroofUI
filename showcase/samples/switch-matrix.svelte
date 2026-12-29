<script lang="ts">
import { SwitchMatrix } from '@dawnroof/ui'
let items = $state(['超时', '恢复', '中断'].map(id => ({ id, label: id, checked: id !== '恢复' })))
</script>

<SwitchMatrix {items} onchange={(id, checked) => {
  const item = items.find(i => i.id === id)
  if (item) item.checked = checked
}} />
