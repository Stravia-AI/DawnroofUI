<script lang="ts">
import ConnectedIdentityRow from '@dawnroof/ui/components/connected-identity-row'
import ConfirmDialog from '@dawnroof/ui/components/confirm-dialog'
import Mail from '@lucide/svelte/icons/mail'

let connected = $state(true)
</script>

<div class="mx-auto w-full max-w-lg">
  {#if connected}
    <ConnectedIdentityRow name="邮箱" identifier="l•••@example.org" verified lastLogin="昨天 16:40"
      labels={{ verified: '已验证', lastLogin: '最近登录' }}>
      {#snippet icon()}<Mail class="size-5" />{/snippet}
      {#snippet actions()}
        <ConfirmDialog title="解除邮箱绑定？" description="解绑后不能再用此邮箱登录。" destructive labels={{ cancel: '取消', confirm: '解除绑定' }} onConfirm={() => { connected = false }}>
          {#snippet trigger()}<span class="text-sm text-destructive">解除绑定</span>{/snippet}
        </ConfirmDialog>
      {/snippet}
    </ConnectedIdentityRow>
  {:else}
    <p role="status">已解除绑定</p>
  {/if}
</div>
