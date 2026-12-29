<script lang="ts">
import { Switch } from '@dawnroof/ui/ui/switch'
let checked = $state(true)
</script>

<div class="flex items-center gap-3">
  <Switch bind:checked aria-label="通知" />{checked ? '已启用' : '已关闭'}
  <Switch size="sm" disabled aria-label="不可用" />
</div>
