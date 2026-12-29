<script lang="ts">
import * as Collapsible from '@dawnroof/ui/ui/collapsible'
import { Button } from '@dawnroof/ui/ui/button'
</script>

<Collapsible.Root class="grid gap-3">
  <Collapsible.Trigger>
    {#snippet child({ props })}<Button {...props} class="w-fit" variant="outline">查看采集范围 ▾</Button>{/snippet}
  </Collapsible.Trigger>
  <Collapsible.Content>耗时、状态与节点位置</Collapsible.Content>
</Collapsible.Root>
