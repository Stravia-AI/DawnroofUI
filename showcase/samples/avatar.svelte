<script lang="ts">
import { Avatar } from '@dawnroof/ui/ui/avatar'
</script>

<div class="flex items-center justify-center gap-5">
  <Avatar size="sm" name="Aki Mori" />
  <Avatar name="林溪">
    {#snippet status()}<span class="block size-2.5 rounded-full bg-success" role="img" aria-label="在线"></span>{/snippet}
  </Avatar>
  <Avatar size="lg" name="Sam Wu" />
</div>
