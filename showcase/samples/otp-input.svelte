<script lang="ts">
import { OtpInput } from '@dawnroof/ui/ui/otp-input'
const digitLabel = (index: number, total: number) => `第 ${index} 位，共 ${total} 位`
</script>

<OtpInput {digitLabel} ariaLabel="验证码" />
<OtpInput {digitLabel} ariaLabel="无效示例" length={4} invalid />
