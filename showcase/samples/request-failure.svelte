<script lang="ts">
import { RequestFailure } from '@dawnroof/ui'
let done = $state(false)
</script>

{#if done}已重新加载{:else}
  <RequestFailure message="暂时无法读取日志" retryLabel="重试" retry={() => done = true} />
{/if}
