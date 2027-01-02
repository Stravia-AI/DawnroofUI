<script lang="ts">
import type { ComponentProps } from 'svelte'
import ChevronLeft from '@lucide/svelte/icons/chevron-left'
import ChevronRight from '@lucide/svelte/icons/chevron-right'
import { localDateTime, localTimestamp } from '../utils/local-date-time.js'
import type { StatsRangeValue } from '../utils/stats-window.js'
import type { DurationPreset } from '../internal/date-time-range.js'
import { timeWindow } from '../internal/time-window.js'
import DateTimeRangePicker from './date-time-range-picker.svelte'

type Picker = ComponentProps<typeof DateTimeRangePicker>
const defaults = {
  previous: 'Earlier window', next: 'Later window', live: 'Live', returnLive: 'Return to live',
  custom: 'Custom', range: 'Choose time range', order: 'End must be after start',
}
const uid = $props.id()
let {
  id = uid, range = $bindable(), presets, labels = {}, seconds = false, minuteStep = 1,
  min, max, maxRangeMs, locale, weekStartsOn, portalTarget, disabled, side, placeholder,
  'aria-describedby': describedBy, 'aria-invalid': invalid,
}: Pick<Picker,
  | 'seconds' | 'minuteStep' | 'min' | 'max' | 'maxRangeMs' | 'locale' | 'weekStartsOn'
  | 'portalTarget' | 'disabled' | 'side' | 'placeholder' | 'aria-describedby' | 'aria-invalid'
> & {
  id?: string
  range: StatsRangeValue
  presets: readonly DurationPreset[]
  labels?: Picker['labels'] & Partial<typeof defaults>
} = $props()
const text = $derived({ ...defaults, ...labels })
const limits = $derived({ seconds, minuteStep, min, max, maxRangeMs })
const start = $derived(localDateTime(range.startMs, seconds))
const end = $derived(localDateTime(range.endMs, seconds))
const span = $derived(range.endMs - range.startMs)
const selected = $derived(presets.findIndex(p => p.durationMs === span))
const badge = $derived(presets[selected]?.label ?? text.custom)
const title = $derived(`${badge} ${start.replace('T', ' ')} → ${range.live ? text.live : end.replace('T', ' ')}`)
const year = $derived(start.slice(0, 4) !== end.slice(0, 4))
// 历史翻页固定在离开实时的边界，避免秒级窗口因操作耗时无法原路返回。
let history = $state.raw<{ range: StatsRangeValue; edge: number }>()
function edge() {
  if (range.live) return range.endMs
  return history?.range === range ? history.edge : Date.now()
}
function page(direction: -1 | 1) {
  return timeWindow(span, edge(), limits, { range, direction })
}
function resume(durationMs: number) {
  const next = timeWindow(durationMs, Date.now(), limits)
  if (!next) return false
  history = undefined
  range = next
  return true
}
function shift(direction: -1 | 1) {
  const next = page(direction)
  if (!next) return
  if (next.live) resume(span)
  else {
    const boundary = edge()
    range = next
    history = { range, edge: boundary }
  }
}
function apply(a: string, b: string) {
  history = undefined
  range = { startMs: localTimestamp(a, true), endMs: localTimestamp(b, true), live: false }
}
</script>

{#snippet liveBadge()}
  <span class="live">{text.live}</span>
{/snippet}

{#snippet trigger()}
  <span class="interval" {title}>
    <span class="badge">{badge}</span>
    <span>{start.slice(year ? 0 : 5, 16).replace('T', ' ')}<span class="seconds">{start.slice(16)}</span></span>
    <span class="text-muted-foreground">→</span>
    {#if range.live}
      {@render liveBadge()}
    {:else}
      <span>{end.slice(start.slice(0, 10) === end.slice(0, 10) ? 11 : year ? 0 : 5, 16).replace('T', ' ')}<span class="seconds">{end.slice(16)}</span></span>
    {/if}
  </span>
{/snippet}

<div class="window" data-time-window-picker="">
  <div class="capsule">
    <button type="button" aria-label={text.previous} disabled={disabled || !page(-1)} onclick={() => shift(-1)}><ChevronLeft size={15} /></button>
    <DateTimeRangePicker {id} {start} {end} {presets} {seconds} {minuteStep} {min} {max} {maxRangeMs}
      {locale} {weekStartsOn} {portalTarget} {disabled} {side} {placeholder} labels={text} required
      aria-label={`${text.range}: ${title}`} aria-describedby={describedBy} aria-invalid={invalid}
      windowMode={{ trigger, selected, live: range.live, liveBadge, available: presets.map(p => !!timeWindow(p.durationMs, Date.now(), limits)),
        onpreset: i => resume(presets[i].durationMs), onapply: apply }} />
    <button type="button" aria-label={text.next} disabled={disabled || !page(1)} onclick={() => shift(1)}><ChevronRight size={15} /></button>
  </div>
  {#if !range.live}
    <button class="return" type="button" disabled={disabled || !timeWindow(span, Date.now(), limits)} onclick={() => resume(span)}>{text.returnLive}</button>
  {/if}
</div>

<style>
  .window, .capsule, .interval, button, .live { display: flex; align-items: center; }
  .window, .interval { flex-wrap: wrap; gap: .125rem .5rem; }
  .window { max-width: 100%; min-width: 0; font-size: .8125rem; font-variant-numeric: tabular-nums; }
  .capsule { min-width: 0; max-width: 100%; background: var(--background); border: 1px solid var(--border); border-radius: 1.25rem; }
  .capsule:focus-within { border-color: var(--ring); }
  button { justify-content: center; border-radius: 1rem; min-height: 2rem; min-width: 2rem; color: var(--muted-foreground); }
  button:disabled { opacity: .4; }
  button:enabled:hover, .interval:hover { background: var(--accent); }
  .interval { justify-content: center; padding: .3125rem .5rem; border-inline: 1px solid var(--border); overflow-wrap: anywhere; }
  .badge, .return { color: var(--brand); font-size: .75rem; padding: 0 .5rem; }
  .badge { border-radius: 1rem; background: var(--brand-soft); font-weight: 500; line-height: 1.375rem; }
  .live { gap: .375rem; color: var(--success); font-size: .75rem; }
  @media (width < 36rem) {
    .interval { column-gap: .375rem; padding-inline: .25rem; font-size: .75rem; }
    .badge { padding-inline: .375rem; }
    .seconds { display: none; }
  }
  .live::before { content: ''; width: .375rem; height: .375rem; background: currentColor; border-radius: 50%; box-shadow: 0 0 0 3px var(--success-soft); }
</style>
