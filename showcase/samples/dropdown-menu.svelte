<script lang="ts">
import * as DropdownMenu from '@dawnroof/ui/ui/dropdown-menu'
import { Button } from '@dawnroof/ui/ui/button'
let view = $state('列表')
</script>

<DropdownMenu.Root>
  <DropdownMenu.Trigger>
    {#snippet child({ props })}<Button {...props} class="w-fit" variant="outline">视图：{view} ▾</Button>{/snippet}
  </DropdownMenu.Trigger>
  <DropdownMenu.Content>
    {#each ['列表', '网格'] as item}
      <DropdownMenu.Item onSelect={() => view = item}>{item}</DropdownMenu.Item>
    {/each}
  </DropdownMenu.Content>
</DropdownMenu.Root>
