<script lang="ts">
import OAuthProviderList from '@dawnroof/ui/components/oauth-provider-list'
import Building from '@lucide/svelte/icons/building-2'

const providers = [
  { id: 'wechat', label: '微信', icon: 'wechat' }, { id: 'qq', label: 'QQ', icon: 'qq' },
  { id: 'alipay', label: '支付宝', icon: 'alipay' }, { id: 'microsoft', label: 'Microsoft', icon: 'microsoft' },
  { id: 'google', label: 'Google', icon: 'google' }, { id: 'github', label: 'GitHub', icon: 'github' },
  { id: 'oidc', label: 'OpenID Connect', icon: 'oidc', hint: '单点登录' },
  { id: 'work', label: '组织账户', icon: 'custom', hint: '仅限成员' },
] as const
let selected = $state('')
</script>

<div class="mx-auto grid w-full max-w-md gap-3">
  <OAuthProviderList {providers} layout="grid" onSelect={id => selected = id}>
    {#snippet customIcon()}<Building />{/snippet}
  </OAuthProviderList>
  <p class="text-center text-sm text-muted-foreground" aria-live="polite">{selected ? `已选择 ${providers.find(item => item.id === selected)?.label}` : '选择登录方式'}</p>
</div>
