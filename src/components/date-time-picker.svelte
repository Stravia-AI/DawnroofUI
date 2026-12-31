<script lang="ts">
import CalendarIcon from '@lucide/svelte/icons/calendar'
import ClockIcon from '@lucide/svelte/icons/clock'
import { clockParts, pickerSelection } from '../internal/date-time-picker.js'
import TimeWing from '../internal/time-wing.svelte'
import { parseDate, type DateValue } from '@internationalized/date'
import { Button } from '../ui/button/index.js'
import { Calendar } from '../ui/calendar/index.js'
import * as InputGroup from '../ui/input-group/index.js'
import * as Popover from '../ui/popover/index.js'
import { isLocalDate, isLocalTime, localDateTime, localTimestamp } from '../utils/local-date-time.js'

const defaults = {
  date: 'Choose date', time: 'Choose time', datetime: 'Choose date and time',
  hour: 'Hour', minute: 'Minute', second: 'Second', today: 'Today', now: 'Now',
  clear: 'Clear', confirm: 'Confirm', invalid: (format: string) => `Enter a valid value in ${format} format.`,
}

interface Props {
  labels?: Partial<typeof defaults>
  locale?: string
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  id: string
  /** 本地日期、24 小时时刻或用 T 分隔的本地日期时间；空串表示未设置。 */
  value: string
  type?: 'date' | 'time' | 'datetime'
  seconds?: boolean
  minuteStep?: 1 | 15
  required?: boolean
  disabled?: boolean
  portalTarget?: HTMLElement
  'aria-invalid'?: boolean
  'aria-describedby'?: string
}

let {
  id,
  labels = {},
  locale = 'en-US',
  weekStartsOn,
  value = $bindable(),
  type = 'datetime',
  seconds = false,
  minuteStep = 1,
  required = false,
  disabled = false,
  portalTarget,
  'aria-invalid': invalid,
  'aria-describedby': describedBy,
}: Props = $props()

const text = $derived({ ...defaults, ...labels })
const label = $derived(text[type])
const format = $derived(
  type === 'date' ? 'YYYY-MM-DD' : type === 'time' ? (seconds ? 'HH:mm:ss' : 'HH:mm') : seconds ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD HH:mm',
)
const malformed = $derived(
  value !== '' &&
    (type === 'date'
      ? !isLocalDate(value)
      : type === 'time'
        ? !isLocalTime(value, seconds)
        : !Number.isFinite(localTimestamp(value, seconds))),
)
let input = $state<HTMLInputElement | null>(null)
$effect(() => {
  input?.setCustomValidity(malformed ? text.invalid(format) : '')
})

// 弹层内的修改在确定前不影响表单、脏状态或重置预览。
let open = $state(false)
let day = $state.raw<DateValue>()
let clock = $state<string[]>([])

function setDraft(source: string, shortcut = false) {
  const [date, time] = source.split('T')
  day = parseDate(date)
  clock = clockParts(time, seconds, minuteStep, shortcut)
}

const selection = $derived(pickerSelection(type, day?.toString(), clock, minuteStep, seconds))

function changeOpen(next: boolean) {
  if (next === open) return
  if (next) {
    const now = localDateTime(new Date(), seconds)
    if (!value || malformed) setDraft(now, true)
    else if (type === 'date') setDraft(`${value}T00:00`)
    else if (type === 'time') setDraft(`${now.slice(0, 10)}T${value}`)
    else setDraft(value)
  }
  open = next
}

function commit(selection: string) {
  value = selection
  open = false
}
</script>

<Popover.Root bind:open={() => open, changeOpen}>
  <InputGroup.Root>
    <InputGroup.Input
      {id}
      {required}
      {disabled}
      bind:ref={input}
      bind:value={() => type === 'datetime' ? value.replace(/^(\d{4}-\d{2}-\d{2})T/, '$1 ') : value,
        (next) => value = type === 'datetime' ? String(next).replace(/^(\d{4}-\d{2}-\d{2}) /, '$1T') : String(next)}
      placeholder={format}
      autocomplete="off"
      class="tabular-nums"
      aria-invalid={invalid || malformed}
      aria-describedby={describedBy}
      onkeydown={(event: KeyboardEvent) => {
        if (event.altKey && event.key === 'ArrowDown') {
          event.preventDefault()
          changeOpen(true)
        }
      }} />
    <InputGroup.Addon align="inline-end">
      <Popover.Trigger {disabled}>
        {#snippet child({ props })}
          <InputGroup.Button {...props} aria-label={label} size="icon-sm">
            {#if type === 'time'}<ClockIcon />{:else}<CalendarIcon />{/if}
          </InputGroup.Button>
        {/snippet}
      </Popover.Trigger>
    </InputGroup.Addon>
  </InputGroup.Root>
  <!-- 不能先按下方剩余高度压扁内容，否则浮层会误判无需翻转。预留半屏扣除触发器与碰撞边距。 -->
  <Popover.Content
    portalProps={{ to: portalTarget }}
    aria-label={label}
    align="end"
    collisionPadding={8}
    data-date-time-picker={type}
    class="grid w-auto max-w-[calc(100vw-1rem)] max-h-[max(50dvh-1.75rem,var(--bits-popover-content-available-height))] gap-1.5 overflow-auto p-2">
    {#if type !== 'time'}
      <Calendar
        type="single"
        bind:value={day}
        {locale}
        {weekStartsOn}
        captionLayout="dropdown"
        calendarLabel={label}
        fixedWeeks
        initialFocus
        preventDeselect
        class="mx-auto p-0 [--cell-size:1.875rem] [&_div:has(>[data-calendar-header])]:gap-1 [&_tbody_tr]:mt-0" />
    {/if}
    {#if type !== 'date'}
      <TimeWing {label} {text} {seconds} {minuteStep} bind:clock
        onenter={() => { if (selection !== undefined) commit(selection) }} />
    {/if}
    <div class="col-span-full flex flex-wrap items-center gap-1 border-t pt-1.5">
      {#if !required}
        <Button variant="ghost" size="sm" onclick={() => commit('')}>{text.clear}</Button>
      {/if}
      <Button variant="ghost" size="sm" onclick={() => setDraft(localDateTime(new Date(), seconds), true)}>
        {type === 'date' ? text.today : text.now}
      </Button>
      <Button
        size="sm"
        class="ms-auto"
        disabled={selection === undefined}
        onclick={() => { if (selection !== undefined) commit(selection) }}>
        {text.confirm}
      </Button>
    </div>
  </Popover.Content>
</Popover.Root>

<style>
  @media (min-width: 30rem) {
    :global([data-date-time-picker='datetime']) {
      grid-template-columns: auto auto;
      column-gap: 0.625rem;
    }
  }
  @media (width < 30rem) {
    :global([data-date-time-picker='datetime']) { gap: 0.25rem; padding-block: 0.375rem; }
    :global([data-date-time-picker='datetime'] [data-calendar-root]) { --cell-size: 1.625rem; }
    :global([data-date-time-picker='datetime'] [data-calendar-grid-row]) { gap: 0.375rem; }
  }
</style>
