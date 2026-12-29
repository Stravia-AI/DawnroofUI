<script lang="ts">
import * as AlertDialog from '@dawnroof/ui/ui/alert-dialog'
import { Button } from '@dawnroof/ui/ui/button'
</script>

<AlertDialog.Root>
  <AlertDialog.Trigger>
    {#snippet child({ props })}<Button {...props} class="w-fit" variant="outline">停止刷新</Button>{/snippet}
  </AlertDialog.Trigger>
  <AlertDialog.Content>
    <AlertDialog.Header>
      <AlertDialog.Title>停止刷新</AlertDialog.Title>
      <AlertDialog.Description>当前每分钟自动更新一次。</AlertDialog.Description>
    </AlertDialog.Header>
    <AlertDialog.Footer>
      <AlertDialog.Cancel>返回</AlertDialog.Cancel>
      <AlertDialog.Action>确认</AlertDialog.Action>
    </AlertDialog.Footer>
  </AlertDialog.Content>
</AlertDialog.Root>
