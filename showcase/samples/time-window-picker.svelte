<script lang="ts">
import TimeWindowPicker from '@dawnroof/ui/components/time-window-picker'
import { localDateTime } from '@dawnroof/ui/utils/local-date-time'

const labels = {
  range: '选择区间', start: '开始', end: '结束', hour: '时', minute: '分', second: '秒',
  live: '实时', returnLive: '回到实时', previous: '上一窗口', next: '下一窗口', custom: '自定义…',
  invalid: '时间无效', order: '结束须晚于开始', bounds: '超出时间边界', tooLong: '不能超过 24 小时',
  cancel: '取消', apply: '应用',
}
const locale = 'zh-CN'
const minute = 60_000
const hour = 60 * minute
const statsPresets = [6, 24, 72, 168, 360, 720, 2160, 8760].map(h => ({
  label: h === 8760 ? '1y' : h > 24 ? `${h / 24}d` : `${h}h`, durationMs: h * hour,
}))
const logPresets = [5, 10, 30, 60, 240, 720, 1440].map(m => ({
  label: m < 60 ? `${m}m` : `${m / 60}h`, durationMs: m * minute,
}))
const now = Math.floor(Date.now() / 1000) * 1000
const quarter = Math.floor(now / (15 * minute)) * 15 * minute
let stats = $state({ live: true, startMs: quarter - 24 * hour, endMs: quarter })
let logs = $state({ live: true, startMs: now - 30 * minute, endMs: now })
</script>

<div class="grid w-full min-w-0 gap-6">
  <div class="grid min-w-0 gap-2">
    <label for="stats">用量统计 · 每 15 分钟</label>
    <TimeWindowPicker id="stats" bind:range={stats} presets={statsPresets} minuteStep={15}
      max={localDateTime(quarter)} {locale} {labels} />
  </div>
  <div class="grid min-w-0 gap-2">
    <label for="logs">请求记录 · 精确到秒，最多 24 小时</label>
    <TimeWindowPicker id="logs" bind:range={logs} presets={logPresets} seconds maxRangeMs={24 * hour} {locale} {labels} />
  </div>
</div>
