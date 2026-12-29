<script lang="ts">
import { PageHeader } from '@dawnroof/ui'
import { Button } from '@dawnroof/ui/ui/button'
let count = $state(0)
</script>

<PageHeader title="节点" description="切换线路会短暂中断连接。">
  {#snippet actions()}<Button onclick={() => count++}>添加节点 ({count})</Button>{/snippet}
</PageHeader>
