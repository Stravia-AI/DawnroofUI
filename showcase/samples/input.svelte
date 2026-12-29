<script lang="ts">
import { Input } from '@dawnroof/ui/ui/input'
</script>

<Input aria-label="名称" placeholder="输入名称" />
<Input aria-label="无效名称" aria-invalid="true" value="名称重复" />
<Input disabled aria-label="禁用" value="不可编辑" />
