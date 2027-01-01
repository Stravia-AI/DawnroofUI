<script lang="ts">
import { ChatAttachmentTray } from '@dawnroof/ui'
let failed = $state(true)
let removed = $state<string[]>([])
const files = $derived([
  { id: 'file', name: '交接记录.md', kind: 'file', status: 'ready' },
  { id: 'photo', name: '现场照片.png', kind: 'image', status: failed ? 'failed' : 'ready' },
] as const)
</script>

<ChatAttachmentTray items={files.filter(file => !removed.includes(file.id))}
  onremove={id => removed.push(id)} onretry={() => failed = false} />
