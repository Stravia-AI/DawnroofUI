<script lang="ts">
import StatsRange from '@dawnroof/ui/components/stats-range'
import { liveStatsWindow } from '@dawnroof/ui/utils/stats-window'

let range = $state({ live: true, ...liveStatsWindow(6 * 3600000) })
</script>

<StatsRange bind:range locale="zh-CN"
  presets={[{ hours: 6, label: '最近 6 小时' }, { hours: 24, label: '最近一天' }, { hours: 168, label: '最近七天' }]}
  labels={{
    select: '时间窗口', range: '选择时间范围', older: '上一段', newer: '下一段', live: '实时', returnLive: '回到实时',
    start: '开始时间', end: '结束时间', help: '按本地时间选择，精确到每刻钟。', custom: '自定义',
    invalid: '请选择有效且无歧义的整刻钟', order: '结束时间应晚于开始时间', future: '不能超过当前刻钟',
    apply: '应用', cancel: '取消', close: '关闭',
    picker: { datetime: '选择日期和时间', hour: '时', minute: '分', now: '现在', confirm: '确定', invalid: format => `请输入 ${format}` },
  }} />
<output class="text-sm text-muted-foreground">统计时长：{(range.endMs - range.startMs) / 60000} 分钟</output>
