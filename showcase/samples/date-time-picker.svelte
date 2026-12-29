<script lang="ts">
import DateTimePicker from '@dawnroof/ui/components/date-time-picker'
import { localDateTime } from '@dawnroof/ui/utils/local-date-time'

let value = $state(localDateTime(Date.now(), true))
</script>

<div class="grid max-w-sm gap-2">
  <label for="schedule">预约时间</label>
  <DateTimePicker id="schedule" bind:value seconds locale="zh-CN" labels={{
    datetime: '选择日期和时间', hour: '时', minute: '分', second: '秒', now: '现在', clear: '清空', confirm: '确定',
    invalid: format => `请输入 ${format} 格式的日期和时间`,
  }} />
  <output class="font-technical text-sm text-muted-foreground">{value || '未设置'}</output>
</div>
