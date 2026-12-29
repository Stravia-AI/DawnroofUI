<script lang="ts">
import TimeWindowControls from '@dawnroof/ui/components/time-window-controls'
import { readViewState, writeViewState, parseEnum } from '@dawnroof/ui/utils/view-state-storage'

const presets = [{ value: '1', label: '一小时' }, { value: '4', label: '四小时' }]
const key = 'showcase:window'
let value = $state(readViewState(key, v => parseEnum(v, ['1', '4'])) ?? '1')
let offset = $state(0)
const anchor = Date.now()
const duration = $derived(Number(value) * 3600000)
const endMs = $derived(anchor - offset * duration)
</script>

<TimeWindowControls {presets} {value} {endMs} startMs={endMs - duration} live={offset === 0}
  selectedLabel={presets.find(p => p.value === value)!.label}
  labels={{ older: '较早', newer: '较新', range: '回到当前窗口', live: '现在', select: '选择时长' }}
  newerDisabled={offset === 0} onolder={() => offset++} onnewer={() => offset--} onrange={() => offset = 0}
  onpreset={next => { if (next) { value = next; writeViewState(key, next) } }} />
<p class="text-sm text-muted-foreground">点击日期回到当前窗口，所选时长会保存在本机。</p>
