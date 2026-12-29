<script lang="ts">
import { MetricStrip } from '@dawnroof/ui'
import { Switch } from '@dawnroof/ui/ui/switch'
let loading = $state(false)
</script>

<label class="inline-flex w-fit items-center gap-2">加载中 <Switch aria-label="加载中" bind:checked={loading} /></label>
<MetricStrip ariaLabel="运行情况" {loading} items={[
  { label: '在线', value: 6, tone: 'success' }, { label: '重试', value: 2, tone: 'warning' },
  { label: '延迟', value: null }
]} />
