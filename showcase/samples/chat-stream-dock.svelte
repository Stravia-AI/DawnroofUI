<script lang="ts">
import { ChatStreamDock } from '@dawnroof/ui'
import { Button } from '@dawnroof/ui/ui/button'
let count = $state(10)
</script>

<div class="h-56">
  <ChatStreamDock>
    {#snippet transcript()}
      {#each Array(count) as _, i}<p class="py-2">第 {i + 1} 条记录</p>{/each}
    {/snippet}
    <Button variant="outline" onclick={() => count++}>追加记录</Button>
  </ChatStreamDock>
</div>
