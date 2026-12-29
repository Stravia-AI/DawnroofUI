<script lang="ts">
import * as Popover from '@dawnroof/ui/ui/popover'
import { Button } from '@dawnroof/ui/ui/button'
</script>

<Popover.Root>
  <Popover.Trigger>
    {#snippet child({ props })}<Button {...props} class="w-fit" variant="outline">查看采样规则</Button>{/snippet}
  </Popover.Trigger>
  <Popover.Content>每分钟采样，保留七天。</Popover.Content>
</Popover.Root>
