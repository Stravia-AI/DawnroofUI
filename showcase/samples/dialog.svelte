<script lang="ts">
import * as Dialog from '@dawnroof/ui/ui/dialog'
import { Button } from '@dawnroof/ui/ui/button'
</script>

<Dialog.Root>
  <Dialog.Trigger>
    {#snippet child({ props })}<Button {...props} class="w-fit" variant="outline">查看详情</Button>{/snippet}
  </Dialog.Trigger>
  <Dialog.Content closeLabel="关闭">
    <Dialog.Header>
      <Dialog.Title>查看详情</Dialog.Title>
      <Dialog.Description>当前每分钟自动更新一次。</Dialog.Description>
    </Dialog.Header>
    <Dialog.Footer>
      <Dialog.Close>
        {#snippet child({ props })}<Button {...props}>关闭</Button>{/snippet}
      </Dialog.Close>
    </Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>
