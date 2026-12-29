<script lang="ts">
import { ConfirmDialog } from '@dawnroof/ui'
import { Button } from '@dawnroof/ui/ui/button'
let open = $state(false)
let paused = $state(false)
</script>

<Button class="w-fit" onclick={() => open = true}>暂停采集</Button>
<ConfirmDialog bind:open title="暂停采集？" description="暂停期间不会记录新事件。"
  labels={{ cancel: '返回', confirm: '暂停' }} onConfirm={() => { paused = true }} />
{#if paused}已暂停{/if}
