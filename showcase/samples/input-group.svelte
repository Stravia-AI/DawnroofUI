<script lang="ts">
import * as InputGroup from '@dawnroof/ui/ui/input-group'
</script>

<InputGroup.Root>
  <InputGroup.Input type="number" aria-label="超时" value={30} />
  <InputGroup.Addon align="inline-end">秒</InputGroup.Addon>
</InputGroup.Root>
