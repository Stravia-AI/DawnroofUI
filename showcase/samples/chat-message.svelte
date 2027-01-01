<script lang="ts">
import { ChatMessage } from '@dawnroof/ui'
</script>

<ChatMessage role="user">今天有多少条交接记录？</ChatMessage>
<ChatMessage role="assistant">
  {#snippet header()}助手{/snippet}
  今天有 5 条交接记录，其中 2 条待确认。
</ChatMessage>
