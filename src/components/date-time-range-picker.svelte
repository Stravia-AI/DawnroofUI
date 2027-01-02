<script lang="ts">
import type { Snippet } from 'svelte'
import CalendarIcon from '@lucide/svelte/icons/calendar'
import { parseDate, type DateValue } from '@internationalized/date'
import { Button } from '../ui/button/index.js'
import { Calendar, Day } from '../ui/calendar/index.js'
import * as Popover from '../ui/popover/index.js'
import TimeWing from '../internal/time-wing.svelte'
import { pickerSelection, type Endpoint } from '../internal/date-time-picker.js'
import { formatSpan, presetRange, rangeEndpoint, rangeStatus, type RangePreset } from '../internal/date-time-range.js'

const defaults = {
  range: 'Choose date and time range', start: 'Start', end: 'End', hour: 'Hour', minute: 'Minute', second: 'Second',
  lastHour: 'Last hour', lastSix: 'Last 6h', today: 'Today', lastDay: 'Last 24h', lastWeek: 'Last 7d', month: 'This month', custom: 'Custom',
  invalid: 'Invalid time', order: 'End precedes start', bounds: 'Out of bounds', tooLong: 'Range too long',
  clear: 'Clear', cancel: 'Cancel', apply: 'Apply',
}
let {
  id, start = $bindable(), end = $bindable(), labels = {}, locale = 'en-US', weekStartsOn,
  seconds = false, minuteStep = 1, required = false, disabled = false, min, max, maxRangeMs,
  presets, portalTarget, placeholder, side: placement = 'bottom', windowMode, 'aria-label': ariaLabel, 'aria-describedby': describedBy, 'aria-invalid': invalid,
}: {
  id: string
  /** 本地 YYYY-MM-DDTHH:mm[:ss]；空串表示未设置。 */
  start: string
  end: string
  labels?: Partial<typeof defaults>
  locale?: string
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  seconds?: boolean
  minuteStep?: 1 | 15
  required?: boolean
  disabled?: boolean
  min?: string
  max?: string
  maxRangeMs?: number
  presets?: readonly RangePreset[]
  portalTarget?: HTMLElement
  side?: 'top' | 'bottom'
  /** TimeWindowPicker 复用同一弹层；表单默认仍在应用时才提交快捷项。 */
  windowMode?: {
    trigger: Snippet
    live?: boolean
    liveBadge?: Snippet
    selected: number
    available: boolean[]
    onpreset: (index: number) => boolean
    onapply: (start: string, end: string) => void
  }
  placeholder?: string
  'aria-label'?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean
} = $props()
const text = $derived({ ...defaults, ...labels })
const choices: readonly RangePreset[] = $derived(presets ?? [
  { hours: 1, label: text.lastHour }, { hours: 6, label: text.lastSix }, { since: 'today', label: text.today },
  { hours: 24, label: text.lastDay }, { hours: 168, label: text.lastWeek }, { since: 'month', label: text.month },
])
const sides = ['start', 'end'] as const
let open = $state(false)
let dirty = $state(false)
const following = $derived(windowMode?.live && !dirty)
let active = $state<Endpoint>('start')
let selected = $state(-1)
let month = $state.raw<DateValue>()
let hover = $state('')
let draft = $state<Record<Endpoint, ReturnType<typeof rangeEndpoint>>>()

function activate(side: Endpoint) {
  active = side
  hover = ''
  if (draft) month = parseDate(draft[side].date)
}
function loadDraft(preset?: RangePreset) {
  const fallback = presetRange(preset ?? { label: '', hours: 1 }, new Date(), seconds, minuteStep)
  if (!fallback) return
  const source = preset ? fallback : { start, end }
  draft = {
    start: rangeEndpoint(source.start, fallback.start, seconds, minuteStep),
    end: rangeEndpoint(source.end, fallback.end, seconds, minuteStep),
  }
}
// 实时推进只更新端点，不打断用户翻月、悬停或查看结束时间。
$effect.pre(() => {
  if (open && following) loadDraft()
})
function reset(preset?: RangePreset, index = -1) {
  loadDraft(preset)
  selected = index
  activate('start')
}
function changeOpen(next: boolean) {
  if (next && !open) {
    dirty = false
    reset(undefined, windowMode?.selected)
  }
  open = next
}
function freeze() {
  dirty = true
  selected = -1
}
function chooseDay(day?: DateValue) {
  if (!draft || !day) return
  freeze()
  draft[active].date = day.toString()
  hover = ''
  // 连选时停在刚点过的月份，而非跳回旧的结束月份。
  month = day
  active = 'end'
}
function changeClock(clock: string[], side = active) {
  if (!draft) return
  freeze()
  draft[side].clock = clock
  active = side
}
function selectHour(side: Endpoint, hour: string) {
  if (draft) changeClock([hour, ...draft[side].clock.slice(1)], side)
}
function value(side: Endpoint, date?: string) {
  if (!draft) return
  return pickerSelection('datetime', date || draft[side].date, draft[side].clock, minuteStep, seconds)
}
const from = $derived(value('start'))
const to = $derived(value('end'))
const status = $derived.by(() => {
  const result = rangeStatus(from, to, min, max, maxRangeMs)
  return windowMode && result.span === 0 ? { issue: 'order' as const, span: 0 } : result
})
const first = $derived(active === 'start' && hover ? hover : draft?.start.date ?? '')
const last = $derived(active === 'end' && hover ? hover : draft?.end.date ?? '')
const preview = $derived(hover ? rangeStatus(value('start', first), value('end', last)) : status)
const summary = $derived(formatSpan(preview.span, locale))
const committedIssue = $derived(start || end || required ? rangeStatus(start, end, min, max, maxRangeMs).issue : undefined)
let validity = $state<HTMLInputElement>()
$effect(() => {
  validity?.setCustomValidity(committedIssue ? text[committedIssue] : '')
})
function choosePreset(index: number) {
  if (!windowMode) reset(choices[index], index)
  else if (windowMode.onpreset(index)) open = false
}
function commit(a: string, b: string) {
  if (following && selected >= 0) return choosePreset(selected)
  if (windowMode) windowMode.onapply(a, b)
  else {
    start = a
    end = b
  }
  open = false
}
</script>

<!-- 按钮不参与原生表单校验，校验字段只反映已提交值。 -->
<input class="sr-only" bind:this={validity} tabindex="-1" aria-label={ariaLabel ?? text.range}
  {required} {disabled} value={start && end ? `${start} – ${end}` : ''}
  oninvalid={event => { event.preventDefault(); document.getElementById(id)?.focus() }} />
<Popover.Root bind:open={() => open, changeOpen}>
  <Popover.Trigger {id} {disabled} aria-label={ariaLabel ?? text.range} aria-describedby={describedBy}
    aria-invalid={invalid || !!committedIssue}
    class={windowMode ? 'min-w-0 focus-visible:outline-ring disabled:opacity-50' : 'flex h-8 w-full min-w-0 items-center gap-2 rounded-md border bg-background px-2 text-sm tabular-nums hover:border-brand focus-visible:outline-ring disabled:opacity-50 aria-invalid:border-destructive'}>
    {#if windowMode}
      {@render windowMode.trigger()}
    {:else}
      <CalendarIcon class="size-4 shrink-0 text-muted-foreground" />
      {#if start || end}
        <span class="truncate">{start.replace('T', ' ')} – {end.replace('T', ' ')}</span>
      {:else}
        <span class="truncate text-muted-foreground">{placeholder ?? text.range}</span>
      {/if}
    {/if}
  </Popover.Trigger>
  <Popover.Content side={placement} onkeydowncapture={event => {
    if (windowMode && event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      open = false
    }
  }} portalProps={{ to: portalTarget }} aria-label={windowMode ? text.range : ariaLabel ?? text.range} align="start" collisionPadding={8}
    data-date-time-range-picker="" class="w-auto max-w-[calc(100vw-1rem)] gap-0 overflow-auto p-0 tabular-nums">
    {#if draft}
      {@const sameDay = draft.start.date === draft.end.date}
      <div class="board">
        {#if choices.length}
          <div class="rail">
            {#each choices as preset, i (i)}
              <button type="button" aria-pressed={selected === i} title={preset.label}
                disabled={windowMode && (disabled || !windowMode.available[i])}
                onclick={() => choosePreset(i)}>{preset.label}</button>
            {/each}
            <button type="button" aria-pressed={selected === -1} onclick={() => { freeze(); activate('start') }}>{text.custom}</button>
          </div>
        {/if}
        <div class="editor">
          <div class="ends" class:window={windowMode?.live}>
            {#each sides as side (side)}
              {#if side === 'end'}<span class="truncate text-xs text-muted-foreground data-preview:text-brand" title={summary} data-preview={hover || undefined}>{summary}</span>{/if}
              {@const point = draft[side]}
              <button type="button" aria-pressed={active === side} onclick={() => activate(side)}>
                <span class="flex items-center gap-2 whitespace-nowrap">
                  {text[side]}
                  {#if side === 'end' && following}{@render windowMode?.liveBadge?.()}{/if}
                </span>
                <b class="truncate font-medium">{point.date.slice(5)} {point.clock.join(':')}</b>
              </button>
            {/each}
          </div>
          <div class="work">
            <Calendar type="single" bind:placeholder={month} bind:value={() => undefined, chooseDay}
              {locale} {weekStartsOn} calendarLabel={text.range} fixedWeeks initialFocus
              class="mx-auto p-0 [--cell-size:1.6875rem] [&_div:has(>[data-calendar-header])]:gap-0 [&_tbody_tr]:mt-0 [&_tr]:gap-[3px]">
              {#snippet day({ day })}
                {@const date = day.toString()}
                <Day data-date={date} aria-pressed={date >= first && date <= last}
                  data-edge={date === first || date === last || undefined}
                  data-left={date > first && date <= last || undefined} data-right={date >= first && date < last || undefined}
                  data-preview={date === hover || undefined}
                  onpointermove={event => { if (event.pointerType === 'mouse') hover = date }} onpointerleave={() => hover = ''} />
              {/snippet}
            </Calendar>
            <TimeWing label={text[active]} {text} {seconds} {minuteStep} bind:clock={() => draft![active].clock, changeClock}
              oninputfocus={following ? freeze : undefined}
              liveClocks={following ? { start: draft[sameDay ? 'start' : active].clock, end: draft.end.clock } : undefined}
              range={sameDay ? {
                active, select: selectHour,
                start: { hour: draft.start.clock[0], label: `${text.start} ${text.hour}` },
                end: { hour: draft.end.clock[0], label: `${text.end} ${text.hour}` },
              } : undefined} />
          </div>
        </div>
      </div>
      <div class="flex min-h-11 items-center gap-1 border-t px-2 py-1">
        <span role="status" class="me-auto text-xs text-muted-foreground data-error:text-destructive" data-error={status.issue}>
          {status.issue ? text[status.issue] : preview.issue ? text[preview.issue] : summary}
        </span>
        {#if !required}<Button variant="ghost" size="sm" onclick={() => commit('', '')}>{text.clear}</Button>{/if}
        <Button variant="ghost" size="sm" onclick={() => open = false}>{text.cancel}</Button>
        <Button size="sm" disabled={disabled || !!status.issue} onclick={() => { if (from && to && !status.issue) commit(from, to) }}>{text.apply}</Button>
      </div>
    {/if}
  </Popover.Content>
</Popover.Root>

<style>
  .board { display: flex; }
  .rail {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    width: 5.25rem;
    padding: .625rem .3125rem;
    background: color-mix(in srgb, var(--background) 74%, transparent);
    border-inline-end: 1px solid var(--border);
  }
  .board button { font-size: .75rem; height: 1.875rem; }
  .rail button {
    padding-inline: .375rem;
    border-radius: var(--radius-md);
    text-align: start;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .rail button:disabled { opacity: .45; }
  @media (width >= 36rem) {
    .rail:has(:nth-child(8)) button { height: 1.625rem; }
  }
  .rail button:last-child { margin-top: .5rem; position: relative; overflow: visible; }
  .rail button:last-child::before { content: ''; position: absolute; inset: -.5rem .25rem auto; border-top: 1px solid var(--border); }
  .board button:hover { background: var(--accent); }
  .board button[aria-pressed=true] { background: var(--brand-soft); color: var(--brand); border-color: color-mix(in srgb, var(--brand) 40%, transparent); }
  .editor { width: 28.5rem; min-width: 0; }
  .ends {
    display: grid;
    grid-template-columns: 1fr fit-content(25%) 1fr;
    padding: .5rem .5625rem;
    align-items: center;
    gap: .375rem;
  }
  @media (width >= 36rem) {
    .ends.window { grid-template-columns: 1fr fit-content(20%) 1.25fr; }
  }
  .ends button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: .375rem;
    border: 1px solid var(--border);
    border-radius: 1rem;
    min-width: 0;
  }
  .work { display: grid; grid-template-columns: 1fr 1fr; padding-bottom: .375rem; }
  .work :global([data-date]) { position: relative; isolation: isolate; font-size: .8125rem; }
  .work :global([data-date][data-edge]) { background: var(--brand); color: var(--brand-foreground); }
  .work :global([data-date][data-outside-month]:not([data-edge])) { color: var(--muted-foreground); opacity: .65; }
  .work :global([data-left])::before, .work :global([data-right])::after {
    content: '';
    position: absolute;
    inset: 1px 50% 1px -2px;
    background: var(--brand-soft);
    z-index: -1;
  }
  .work :global([data-right])::after { inset-inline: 50% -2px; }
  .work :global([data-date][data-preview]) { outline: 1px dashed var(--brand); outline-offset: -1px; background: var(--popover); color: var(--brand); }
  @media (width < 36rem) {
    :global([data-bits-floating-content-wrapper]:has(> [data-date-time-range-picker])) {
      position: fixed !important;
      transform: none !important;
      inset: 0 !important;
      margin: auto;
      width: fit-content;
      height: fit-content;
    }
    :global([data-date-time-range-picker]) { max-height: calc(100dvh - 1rem); }
    .board { flex-direction: column; width: min(22rem, 100vw - 1rem); }
    .editor, .rail { width: 100%; }
    .rail { flex-direction: row; overflow-x: auto; border: 0; padding: .25rem; scrollbar-width: none; }
    .rail button { flex: none; border-radius: 1rem; }
    .rail button:last-child { margin: 0; }
    .rail button:last-child::before { display: none; }
    .ends { gap: .25rem; padding: .375rem; }
    .ends button { flex-direction: column; height: 2.375rem; gap: 0; }
    .work { grid-template-columns: 1fr; gap: .25rem; padding-inline: .625rem; }
  }
</style>
