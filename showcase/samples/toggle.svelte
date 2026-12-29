<script lang="ts">
import { Toggle } from '@dawnroof/ui/ui/toggle'
let pressed = $state(false)
</script>

<Toggle class="w-fit" variant="outline" bind:pressed>置顶：{pressed ? '是' : '否'}</Toggle>
