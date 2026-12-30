<script lang="ts">
import { MobileAppBar } from '@dawnroof/ui'
import Bell from '@lucide/svelte/icons/bell'
let muted = $state(false)
</script>

<MobileAppBar title="家庭" subtitle={muted ? '通知已静音' : '通知已开启'}>
  {#snippet trailing()}
    <button type="button" class="grid place-items-center" aria-label="静音" aria-pressed={muted} onclick={() => muted = !muted}><Bell class="size-5" /></button>
  {/snippet}
</MobileAppBar>
