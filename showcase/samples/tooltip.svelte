<script lang="ts">
import * as Tooltip from '@dawnroof/ui/ui/tooltip'
import { Button } from '@dawnroof/ui/ui/button'
</script>

<Tooltip.Provider>
  <Tooltip.Root>
    <Tooltip.Trigger>
      {#snippet child({ props })}<Button {...props} class="w-fit" variant="outline">采样频率</Button>{/snippet}
    </Tooltip.Trigger>
    <Tooltip.Content>每分钟更新一次</Tooltip.Content>
  </Tooltip.Root>
</Tooltip.Provider>
