<script lang="ts">
import AccountChoiceCard from '@dawnroof/ui/components/account-choice-card'
import { Input } from '@dawnroof/ui/ui/input'

let message = $state('')
const labels = { verified: '已验证', choice: '选择账户', link: '绑定已有账户', create: '创建新账户', cancel: '取消', confirm: '继续' }
</script>

<div class="mx-auto grid w-full max-w-sm gap-3">
  <AccountChoiceCard provider="GitHub" identifier="lin@example.org" verified {labels}
    onCancel={() => message = '已取消'} onConfirm={choice => message = labels[choice]}>
    {#snippet linkContent()}<Input type="email" aria-label="已有账户邮箱" placeholder="已有账户邮箱" />{/snippet}
    {#snippet createContent()}<Input aria-label="显示名称" placeholder="显示名称" />{/snippet}
  </AccountChoiceCard>
  {#if message}<p role="status" class="text-sm text-muted-foreground">{message}</p>{/if}
</div>
