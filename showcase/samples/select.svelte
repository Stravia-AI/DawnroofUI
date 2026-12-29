<script lang="ts">
import * as Select from '@dawnroof/ui/ui/select'
let value = $state('上海')
</script>

<Select.Root type="single" bind:value>
  <Select.Trigger aria-label="站点">{value}</Select.Trigger>
  <Select.Content>
    {#each ['上海', '杭州'] as site}<Select.Item value={site} label={site}>{site}</Select.Item>{/each}
  </Select.Content>
</Select.Root>
