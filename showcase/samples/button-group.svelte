<script lang="ts">
import * as ButtonGroup from '@dawnroof/ui/ui/button-group'
import { Button } from '@dawnroof/ui/ui/button'
let scale = $state(100)
</script>

<ButtonGroup.Root>
  <Button variant="outline" onclick={() => scale -= 10} disabled={scale <= 10}>缩小</Button>
  <ButtonGroup.Text>{scale}%</ButtonGroup.Text>
  <Button variant="outline" onclick={() => scale += 10}>放大</Button>
</ButtonGroup.Root>
