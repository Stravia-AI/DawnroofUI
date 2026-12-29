<script lang="ts">
import { onMount, type ComponentProps } from 'svelte'
import { liveStatsWindow, parseLocalStatsDateTime, type StatsRangeValue } from '../utils/stats-window.js'
import { localDateTime } from '../utils/local-date-time.js'
import * as Dialog from '../ui/dialog/index.js'
import * as Field from '../ui/field/index.js'
import DateTimePicker from './date-time-picker.svelte'
import { Button } from '../ui/button/index.js'
import TimeWindowControls from './time-window-controls.svelte'

const defaults = {
  custom: 'Custom', range: 'Choose time range', returnLive: 'Return to live',
  help: 'Choose local times in 15-minute increments.', start: 'Start', end: 'End',
  invalid: 'Enter a valid, unambiguous quarter-hour time.', order: 'End must be after start.',
  future: 'End cannot exceed the current 15-minute interval.', cancel: 'Cancel', apply: 'Apply', close: 'Close',
}
const hourMs = 3_600_000
let {
  range = $bindable(), labels = {}, locale, formatTime,
  presets = [
    { hours: 6, label: '6 hours' }, { hours: 24, label: '24 hours' }, { hours: 72, label: '3 days' },
    { hours: 168, label: '7 days' }, { hours: 360, label: '15 days' }, { hours: 720, label: '30 days' },
    { hours: 2160, label: '90 days' }, { hours: 8760, label: '1 year' },
  ],
}: {
  range: StatsRangeValue
  labels?: Partial<typeof defaults> & ComponentProps<typeof TimeWindowControls>['labels'] & {
    picker?: ComponentProps<typeof DateTimePicker>['labels']
  }
  locale?: string
  formatTime?: (ms: number) => string
  presets?: readonly { hours: number; label: string }[]
} = $props()
const id = $props.id()
const text = $derived({ ...defaults, ...labels })
const { live, startMs, endMs } = $derived(range)
const spanMs = $derived(endMs - startMs)
const validSpan = $derived(Number.isFinite(spanMs) && spanMs > 0)
let limit = $state(liveStatsWindow(0).endMs)
const windowPresets = $derived(presets.map(({ hours, label }) => ({ value: String(hours), label })))
const hours = $derived(windowPresets.find(p => Number(p.value) * hourMs === spanMs)?.value ?? '')
let rangeOpen = $state(false)
let draftStart = $state('')
let draftEnd = $state('')
const draftStartMs = $derived(parseLocalStatsDateTime(draftStart))
const draftEndMs = $derived(parseLocalStatsDateTime(draftEnd))
// 每个问题就地显示在出问题的字段下；整刻钟规则本身只在对话框说明里出现一次。
const startIssue = $derived(draftStartMs == null ? text.invalid : null)
const endIssue = $derived.by(() => {
  if (draftEndMs == null) return text.invalid
  if (draftStartMs != null && draftEndMs <= draftStartMs) return text.order
  if (draftEndMs > limit) return text.future
  return null
})
const validDraftRange = $derived(startIssue == null && endIssue == null)
function returnLive(span = spanMs): void {
  if (!Number.isFinite(span) || span <= 0) return
  const bounds = liveStatsWindow(span)
  limit = bounds.endMs
  range = { live: true, ...bounds }
}
function syncLimit(): void {
  if (document.hidden) return
  limit = liveStatsWindow(0).endMs
  if (live && validSpan && limit !== endMs) returnLive()
}
onMount(() => {
  document.addEventListener('visibilitychange', syncLimit)
  const timer = setInterval(syncLimit, 30_000)
  return () => {
    document.removeEventListener('visibilitychange', syncLimit)
    clearInterval(timer)
  }
})
function selectPreset(value: string): void {
  const preset = presets.find(p => String(p.hours) === value)
  if (preset && Number.isFinite(preset.hours) && preset.hours > 0) returnLive(preset.hours * hourMs)
}
function shiftWindow(direction: -1 | 1): void {
  syncLimit()
  if (!validSpan) return
  const start = startMs + direction * spanMs
  const end = start + spanMs
  if (start < 0 || end > limit) return
  range = { live: false, startMs: start, endMs: end }
}
function openRange(): void {
  syncLimit()
  draftStart = localDateTime(startMs)
  draftEnd = localDateTime(endMs)
  rangeOpen = true
}
function applyRange(): void {
  if (!validDraftRange || draftStartMs == null || draftEndMs == null) return
  range = { live: false, startMs: draftStartMs, endMs: draftEndMs }
  rangeOpen = false
}
const selectedPresetLabel = $derived(
  windowPresets.find((preset) => preset.value === hours)?.label ?? text.custom,
)
</script>

<TimeWindowControls
  presets={windowPresets}
  value={hours}
  selectedLabel={selectedPresetLabel}
  {startMs}
  {endMs}
  {live}
  {labels}
  {formatTime}
  olderDisabled={!validSpan || startMs < spanMs}
  newerDisabled={!validSpan || endMs + spanMs > limit}
  onpreset={selectPreset}
  onolder={() => shiftWindow(-1)}
  onnewer={() => shiftWindow(1)}
  onrange={openRange}
  trailing={liveAction} />
{#snippet liveAction()}
  {#if !live}<Button variant="ghost" size="sm" disabled={!validSpan} onclick={() => returnLive()}>{text.returnLive}</Button>{/if}
{/snippet}
<Dialog.Root bind:open={rangeOpen}>
  <Dialog.Content closeLabel={text.close}>
    <Dialog.Header>
      <Dialog.Title>{text.range}</Dialog.Title>
      <Dialog.Description>{text.help}</Dialog.Description>
    </Dialog.Header>
    <form
      class="flex flex-col gap-4"
      onsubmit={(event) => {
        event.preventDefault()
        applyRange()
      }}>
      <Field.FieldGroup>
        <Field.Field data-invalid={startIssue != null || undefined}>
          <Field.FieldLabel for="{id}-start">{text.start}</Field.FieldLabel>
          <DateTimePicker
            {locale}
            labels={labels.picker}
            id="{id}-start"
            minuteStep={15}
            required
            bind:value={draftStart}
            aria-invalid={startIssue != null}
            aria-describedby={startIssue ? `${id}-start-error` : undefined} />
          {#if startIssue}<Field.FieldError id="{id}-start-error">{startIssue}</Field.FieldError>{/if}
        </Field.Field>
        <Field.Field data-invalid={endIssue != null || undefined}>
          <Field.FieldLabel for="{id}-end">{text.end}</Field.FieldLabel>
          <DateTimePicker
            {locale}
            labels={labels.picker}
            id="{id}-end"
            minuteStep={15}
            required
            bind:value={draftEnd}
            aria-invalid={endIssue != null}
            aria-describedby={endIssue ? `${id}-end-error` : undefined} />
          {#if endIssue}<Field.FieldError id="{id}-end-error">{endIssue}</Field.FieldError>{/if}
        </Field.Field>
      </Field.FieldGroup>
      <Dialog.Footer>
        <Button type="button" variant="outline" onclick={() => (rangeOpen = false)}>{text.cancel}</Button>
        <Button type="submit" disabled={!validDraftRange}>{text.apply}</Button>
      </Dialog.Footer>
    </form>
  </Dialog.Content>
</Dialog.Root>
