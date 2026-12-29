<script lang="ts">
import { AuthenticatorSetup } from '@dawnroof/ui'
let error = $state('')
</script>

<AuthenticatorSetup secret="仅演示，无法绑定" secretLabel="示例文本" codeLabel="验证码"
  submitLabel="验证" {error} onSubmit={() => error = '演示环境不进行真实验证'} />
