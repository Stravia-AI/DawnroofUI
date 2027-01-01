<script lang="ts">
import { ChatComposer } from '@dawnroof/ui'
let value = $state('')
let sending = $state(false)
</script>

<ChatComposer bind:value state={sending ? 'streaming' : 'idle'} placeholder="输入消息，@ 提及成员，/ 选择命令"
  items={[{ id: 'lin', trigger: '@', label: '林雨' }, { id: 'summary', trigger: '/', label: '总结' }]}
  onsubmit={() => { sending = true; value = '' }} onstop={() => sending = false} />
