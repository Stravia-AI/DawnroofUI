<script lang="ts">
import { SecretInput } from '@dawnroof/ui'
let value = $state('仅演示文本')
</script>

<SecretInput aria-label="演示文本" showLabel="显示" hideLabel="隐藏" bind:value />
