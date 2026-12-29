<script lang="ts">
import { Textarea } from '@dawnroof/ui/ui/textarea'
let value = $state('')
</script>

<Textarea aria-label="备注" bind:value placeholder="交接说明" />
<p>{value.length} 个字符</p>
