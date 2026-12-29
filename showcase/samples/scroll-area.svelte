<script lang="ts">
import { ScrollArea } from '@dawnroof/ui/ui/scroll-area'
</script>

<ScrollArea class="h-32">
  {#each Array(20) as _, index}<p class="p-2">记录 {index + 1}</p>{/each}
</ScrollArea>
