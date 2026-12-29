<script lang="ts">
import { RecoveryCodesStub } from '@dawnroof/ui'
const labels = {
  copyLabel: '复制全部', copiedLabel: '已复制', copyErrorLabel: '复制失败',
  savedLabel: '已保存', confirmLabel: '我已保存恢复码',
}
</script>

<RecoveryCodesStub {...labels} codes={['示例甲', '示例乙', '示例丙', '示例丁']} title="短码" />
<RecoveryCodesStub {...labels} codes={['STRAVIA-DEMO-CODE-987654', 'STRAVIA-DEMO-CODE-123456']} title="长码" />
