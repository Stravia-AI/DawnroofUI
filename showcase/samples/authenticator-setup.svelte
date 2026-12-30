<script lang="ts">
import { AuthenticatorSetup } from '@dawnroof/ui'
let error = $state('')
</script>

<AuthenticatorSetup secret="仅演示，无法绑定" secretLabel="手动设置密钥" codeLabel="验证码"
  copyLabel="复制" copiedLabel="已复制" copyErrorLabel="复制失败"
  showLabel="显示密钥" hideLabel="隐藏密钥" digitLabel={i => `验证码第 ${i} 位`}
  submitLabel="验证" {error} onSubmit={() => error = '演示环境不进行真实验证'} />
