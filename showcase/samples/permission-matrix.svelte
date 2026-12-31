<script lang="ts">
import PermissionMatrix from '@dawnroof/ui/components/permission-matrix'

type PermissionValue = import('@dawnroof/ui').PermissionValue

const groups = [{ id: 'notes', label: '共享笔记', items: [
  { id: 'read', label: '浏览', description: '查看笔记和附件', inherited: 'allow' },
  { id: 'edit', label: '编辑', description: '修改正文和标题', inherited: 'allow' },
  { id: 'share', label: '分享', description: '创建公开链接', inherited: 'deny' },
] }] as const
let values = $state<Record<string, PermissionValue>>({ edit: 'deny' })
</script>

<div class="mx-auto w-full max-w-xl">
  <PermissionMatrix {groups} {values} onChange={(id, value) => values[id] = value}
    labels={{ inherit: '继承', allow: '允许', deny: '拒绝', source: '角色继承：', effective: '生效：', reset: '恢复继承', empty: '暂无权限' }} />
</div>
