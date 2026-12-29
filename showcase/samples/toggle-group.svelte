<script lang="ts">
import * as ToggleGroup from '@dawnroof/ui/ui/toggle-group'
</script>

<ToggleGroup.Root type="multiple" value={['bold']} aria-label="格式">
  <ToggleGroup.Item value="bold">粗体</ToggleGroup.Item>
  <ToggleGroup.Item value="italic">斜体</ToggleGroup.Item>
</ToggleGroup.Root>
