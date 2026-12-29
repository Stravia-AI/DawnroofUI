<script lang="ts">
import { SplitInspector } from '@dawnroof/ui'
import { Button } from '@dawnroof/ui/ui/button'
let open = $state(true)
</script>

<SplitInspector label="节点详情" bind:open>
  <Button onclick={() => open = !open}>上海一站</Button>
  {#snippet inspector()}<p class="p-6">上海一站 · 延迟 42 毫秒</p>{/snippet}
</SplitInspector>
