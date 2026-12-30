<script lang="ts">
import { BottomNav } from '@dawnroof/ui'
import House from '@lucide/svelte/icons/house'
import Clock from '@lucide/svelte/icons/clock'
import Bell from '@lucide/svelte/icons/bell'
let current = $state('home')
</script>

{#snippet home()}<House class="size-5" />{/snippet}
{#snippet clock()}<Clock class="size-5" />{/snippet}
{#snippet bell()}<Bell class="size-5" />{/snippet}
<BottomNav bind:current items={[
  { id: 'home', label: '家庭', icon: home },
  { id: 'schedule', label: '定时', icon: clock, dot: true },
  { id: 'messages', label: '消息', icon: bell, badge: 2 },
]} />
