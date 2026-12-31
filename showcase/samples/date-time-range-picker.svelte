<script lang="ts">
import DateTimeRangePicker from '@dawnroof/ui/components/date-time-range-picker'

const labels = {
  range: '选择日期时间范围', start: '开始', end: '结束', hour: '时', minute: '分', second: '秒',
  lastHour: '近 1 小时', lastSix: '近 6 小时', today: '今天', lastDay: '近 24 小时', lastWeek: '近 7 天', month: '本月', custom: '自定义',
  invalid: '时间无效', order: '结束早于开始', bounds: '超出时间边界', tooLong: '跨度过长',
  clear: '清空', cancel: '取消', apply: '应用',
}
let start = $state('2026-12-08T09:00:00')
let end = $state('2026-12-17T18:00:00')
let shiftStart = $state('2026-12-18T09:00')
let shiftEnd = $state('2026-12-18T18:00')
let reportStart = $state('2026-12-01T08:15')
let reportEnd = $state('2026-12-01T12:45')
</script>

<div class="grid w-full max-w-md min-w-0 gap-2">
  <label for="logs">日志时间 · 快捷范围</label>
  <DateTimeRangePicker id="logs" bind:start bind:end seconds locale="zh-CN" {labels} />
  <label for="shift" class="mt-3">同日排班 · 拖动两个指针</label>
  <DateTimeRangePicker id="shift" bind:start={shiftStart} bind:end={shiftEnd} locale="zh-CN" {labels} />
  <label for="report" class="mt-3">统计窗口 · 每 15 分钟，最多 24 小时</label>
  <DateTimeRangePicker id="report" bind:start={reportStart} bind:end={reportEnd} required minuteStep={15}
    maxRangeMs={86400000} presets={[]} locale="zh-CN" {labels} />
</div>
