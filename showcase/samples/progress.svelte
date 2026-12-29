<script lang="ts">
import { Progress } from '@dawnroof/ui/ui/progress'
import { Button } from '@dawnroof/ui/ui/button'
let value = $state(60)
</script>

<Progress aria-label="同步进度" {value} />
<Button class="w-fit" onclick={() => value = (value + 10) % 110}>推进进度 · {value}%</Button>
