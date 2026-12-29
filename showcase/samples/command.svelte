<script lang="ts">
import * as Command from '@dawnroof/ui/ui/command'
let result = $state('')
</script>

<Command.Root class="border shadow-card rounded-lg">
  <Command.Input placeholder="搜索操作" />
  <Command.List>
    <Command.Empty>没有匹配的操作</Command.Empty>
    {#each ['新建项目', '查看日志'] as action}
      <Command.Item value={action} onSelect={() => result = action}>{action}</Command.Item>
    {/each}
  </Command.List>
</Command.Root>
<output>{result}</output>
