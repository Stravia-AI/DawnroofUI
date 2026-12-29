<script lang="ts">
import * as RadioGroup from '@dawnroof/ui/ui/radio-group'
</script>

<RadioGroup.Root value="auto" aria-label="刷新模式" class="flex gap-5">
  <label class="inline-flex items-center gap-2"><RadioGroup.Item value="auto" />自动</label>
  <label class="inline-flex items-center gap-2"><RadioGroup.Item value="manual" />手动</label>
</RadioGroup.Root>

<RadioGroup.Root value="day" aria-label="周期" variant="segmented">
  <RadioGroup.Item value="day">日</RadioGroup.Item>
  <RadioGroup.Item value="week">周</RadioGroup.Item>
</RadioGroup.Root>
