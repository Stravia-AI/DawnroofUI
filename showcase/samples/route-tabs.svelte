<script lang="ts">
import { RouteTabs } from '@dawnroof/ui'
const items = ['概览', '日志', '设置'].map(id => ({ id, label: id, href: '#' + id }))
let current = $state('概览')
</script>

{#each ['line', 'pill'] as variant}
  <RouteTabs {items} {current} variant={variant === 'line' ? 'line' : 'pill'}
    onnavigate={(item, event) => { event.preventDefault(); current = item.id }} />
{/each}
