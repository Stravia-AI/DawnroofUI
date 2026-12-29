<script lang="ts">
import { Button } from '@dawnroof/ui/ui/button'
let saved = $state(false)
</script>

<div class="flex flex-wrap items-center gap-3">
  <Button onclick={() => saved = true}>{saved ? '已保存' : '保存修改'}</Button>
  <Button variant="outline" onclick={() => saved = false}>撤销</Button>
  <Button variant="ghost" size="sm" disabled>发布</Button>
</div>
