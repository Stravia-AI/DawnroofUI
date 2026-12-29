<script lang="ts">
import { AuthenticatorSetup } from '@dawnroof/ui'
let error = $state('')
</script>

<AuthenticatorSetup secret="仅演示，无法绑定" secretLabel="示例文本" codeLabel="验证码"
  copyLabel="复制示例文本" copiedLabel="已复制" copyErrorLabel="复制失败"
  showLabel="显示示例文本" hideLabel="隐藏示例文本" digitLabel={i => `验证码第 ${i} 位`}
  submitLabel="验证" {error} onSubmit={() => error = '演示环境不进行真实验证'} />
