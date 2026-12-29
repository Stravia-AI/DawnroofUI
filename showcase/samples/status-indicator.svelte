<script lang="ts">
import StatusIndicator from '@dawnroof/ui/components/status-indicator'
import { Button } from '@dawnroof/ui/ui/button'
import { parseEnumParam } from '@dawnroof/ui/utils/url-query-state'
import { syncQueryParams } from '@dawnroof/ui/utils/url-query-nav'

let pill = $state(parseEnumParam(new URLSearchParams(location.search), 'pill', ['yes', 'no'], 'yes') === 'yes')
function toggle() {
  pill = !pill
  void syncQueryParams(new URL(location.href), { pill: pill ? null : 'no' }, url => history.replaceState(history.state, '', url))
}
</script>

<div class="flex flex-wrap gap-3">
  <StatusIndicator {pill} label="在线" tone="healthy" shape="dot" />
  <StatusIndicator {pill} label="延迟" tone="warning" shape="bar" />
  <StatusIndicator {pill} label="离线" tone="error" shape="diamond" />
  <StatusIndicator {pill} label="未知" shape="hollow" />
</div>
<Button variant="outline" class="w-fit" aria-pressed={pill} onclick={toggle}>胶囊样式</Button>
