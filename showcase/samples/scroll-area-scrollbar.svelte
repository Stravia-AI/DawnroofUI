<script lang="ts">
import { ScrollAreaScrollbar } from '@dawnroof/ui'
import { ScrollArea } from 'bits-ui'
</script>

<ScrollArea.Root type="always" class="relative h-32 overflow-hidden">
  <ScrollArea.Viewport class="size-full">
    {#each Array(24) as _, index}<p>事件 {index + 1}</p>{/each}
  </ScrollArea.Viewport>
  <ScrollAreaScrollbar orientation="vertical" />
</ScrollArea.Root>
