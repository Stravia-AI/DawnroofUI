<script lang="ts">
import * as Sheet from '@dawnroof/ui/ui/sheet'
import { Button } from '@dawnroof/ui/ui/button'
</script>

<Sheet.Root>
  <Sheet.Trigger>
    {#snippet child({ props })}<Button {...props} class="w-fit" variant="outline">查看日志</Button>{/snippet}
  </Sheet.Trigger>
  <Sheet.Content closeLabel="关闭">
    <Sheet.Header class="border-b pr-12">
      <Sheet.Title>查看日志</Sheet.Title>
      <Sheet.Description>当前每分钟自动更新一次。</Sheet.Description>
    </Sheet.Header>
    <div class="route-overlay-body dawnroof-scroll">最近一次采集成功。</div>
    <Sheet.Footer>
      <Sheet.Close>
        {#snippet child({ props })}<Button {...props}>关闭</Button>{/snippet}
      </Sheet.Close>
    </Sheet.Footer>
  </Sheet.Content>
</Sheet.Root>
