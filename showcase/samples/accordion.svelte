<script lang="ts">
import * as Accordion from '@dawnroof/ui/ui/accordion'
</script>

<Accordion.Root type="single" value="上海">
  {#each ['上海', '杭州'] as site}
    <Accordion.Item value={site}>
      <Accordion.Trigger>{site}</Accordion.Trigger>
      <Accordion.Content>{site}节点正常运行</Accordion.Content>
    </Accordion.Item>
  {/each}
</Accordion.Root>
