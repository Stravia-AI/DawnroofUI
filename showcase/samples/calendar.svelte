<script lang="ts">
import { Calendar } from '@dawnroof/ui/ui/calendar'
import { CalendarDate } from '@internationalized/date'
</script>

<Calendar type="single" locale="zh-CN" placeholder={new CalendarDate(2026, 12, 1)} weekdayFormat="long" class="rounded-lg border max-sm:[--cell-size:2.5rem] [&_th]:text-xs" />
