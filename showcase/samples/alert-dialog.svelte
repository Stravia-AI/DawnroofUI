<script lang="ts">
import * as AlertDialog from '@dawnroof/ui/ui/alert-dialog'
</script>

<AlertDialog.Root>
  <AlertDialog.Trigger class="rounded-lg bg-primary px-4 py-2 text-primary-foreground">停止刷新</AlertDialog.Trigger>
  <AlertDialog.Content>
    <AlertDialog.Title>停止刷新</AlertDialog.Title>
    <AlertDialog.Description>当前每分钟自动更新一次。</AlertDialog.Description>
    <AlertDialog.Cancel>返回</AlertDialog.Cancel>
    <AlertDialog.Action>确认</AlertDialog.Action>
  </AlertDialog.Content>
</AlertDialog.Root>
