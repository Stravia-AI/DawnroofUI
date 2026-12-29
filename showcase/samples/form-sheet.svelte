<script lang="ts">
import { FormSheet } from '@dawnroof/ui'
import { Button } from '@dawnroof/ui/ui/button'
import { Input } from '@dawnroof/ui/ui/input'
let open = $state(false)
let saved = $state('杭州')
let draft = $state('')
</script>

<Button onclick={() => { draft = saved; open = true }}>编辑名称：{saved}</Button>
<FormSheet bind:open title="编辑名称" dirty={draft !== saved} submitLabel="保存"
  onsubmit={() => { saved = draft; open = false }}>
  <Input bind:value={draft} aria-label="节点名称" />
</FormSheet>
