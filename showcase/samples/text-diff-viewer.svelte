<script lang="ts">
import { TextDiffViewer } from '@dawnroof/ui'
const original = `# 节点巡检
间隔：30 分钟

检查项目：
- 连接状态
- 请求延迟
- 丢包率
- CPU 使用率
- 可用内存
- 磁盘余量
- 证书有效期
- 同步时间
- 备份状态
- 告警记录

通知：值班组`
const modified = original.replace('30 分钟', '15 分钟').replace('值班组', '网络组\n抄送：值班组')
</script>

<div style="height: 72dvh">
  <TextDiffViewer {original} {modified} leftTitle="上次保存" rightTitle="当前草稿" collapse fill />
</div>
