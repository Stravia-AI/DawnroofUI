<script lang="ts">
import { ChatActivityDisclosure } from '@dawnroof/ui'
</script>

<ChatActivityDisclosure kind="tool" status="completed" elapsedMs={1240}>
  {#snippet title()}查询交接记录{/snippet}
  {#snippet input()}上海一站 · 今天{/snippet}
  {#snippet output()}共 5 条记录{/snippet}
</ChatActivityDisclosure>
