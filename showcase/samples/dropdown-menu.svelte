<script lang="ts">
import * as DropdownMenu from '@dawnroof/ui/ui/dropdown-menu'
let view = $state('列表')
</script>

<DropdownMenu.Root>
  <DropdownMenu.Trigger>视图：{view} ▾</DropdownMenu.Trigger>
  <DropdownMenu.Content>
    {#each ['列表', '网格'] as item}
      <DropdownMenu.Item onSelect={() => view = item}>{item}</DropdownMenu.Item>
    {/each}
  </DropdownMenu.Content>
</DropdownMenu.Root>
