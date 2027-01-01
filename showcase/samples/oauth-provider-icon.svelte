<script lang="ts">
import OAuthProviderIcon from '@dawnroof/ui/components/oauth-provider-icon'
import ConnectedIdentityRow from '@dawnroof/ui/components/connected-identity-row'
</script>

<ConnectedIdentityRow name="GitHub" identifier="l•••@example.org" verified labels={{ verified: '已验证' }}>
  {#snippet icon()}<OAuthProviderIcon icon="github" />{/snippet}
</ConnectedIdentityRow>
