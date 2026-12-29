<script lang="ts">
import { Checkbox } from '@dawnroof/ui/ui/checkbox'
</script>

<div class="flex gap-3">
  <Checkbox aria-label="启用" checked />
  <Checkbox aria-label="部分选中" indeterminate />
  <Checkbox aria-label="不可用" disabled />
</div>
