<script lang="ts">
import { AuthShell } from '@dawnroof/ui'
import { SegmentedControl } from '@dawnroof/ui/ui/segmented-control'
import { Button } from '@dawnroof/ui/ui/button'
const options = [{ value: 'quiet', label: 'quiet' }, { value: 'slit', label: 'slit' }, { value: 'pass', label: 'pass' }] as const
let variant = $state<'quiet' | 'slit' | 'pass'>('pass')
let selected = $state(false)
</script>

<AuthShell {variant} title="进入工作台" description="选择工作空间以继续。">
  {#snippet headerMeta()}
    <SegmentedControl ariaLabel="外壳样式" {options} value={variant} onValueChange={v => variant = v} />
  {/snippet}
  {#snippet brand()}<strong>檐影　Dawnroof</strong>{/snippet}
  <Button onclick={() => selected = !selected}>{selected ? '已选择工作空间' : '选择工作空间'}</Button>
</AuthShell>
