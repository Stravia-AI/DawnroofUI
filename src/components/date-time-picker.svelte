<script lang="ts">
import CalendarIcon from '@lucide/svelte/icons/calendar'
import ClockIcon from '@lucide/svelte/icons/clock'
import { parseDate, type DateValue } from '@internationalized/date'
import { Button } from '../ui/button/index.js'
import { Calendar } from '../ui/calendar/index.js'
import * as InputGroup from '../ui/input-group/index.js'
import * as Popover from '../ui/popover/index.js'
import * as Select from '../ui/select/index.js'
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
const units = $derived(
  seconds ? [text.hour, text.minute, text.second] : [text.hour, text.minute],
)

function setDraft(source: string) {
  const [date, time] = source.split('T')
  day = parseDate(date)
  clock = time.split(':')
  clock[1] = String(Math.floor(Number(clock[1]) / minuteStep) * minuteStep).padStart(2, '0')
  if (seconds) clock[2] ??= '00'
}

const selection = $derived.by(() => {
  const time = clock.join(':')
  if (type === 'time') return isLocalTime(time, seconds) ? time : undefined
  if (!day) return undefined
  if (type === 'date') return day.toString()
  const candidate = `${day}T${time}`
  return Number.isFinite(localTimestamp(candidate, seconds)) ? candidate : undefined
})

function changeOpen(next: boolean) {
  if (next === open) return
  if (next) {
    const now = localDateTime(new Date(), seconds)
    if (!value || malformed) setDraft(now)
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
  <Popover.Content
    portalProps={{ to: portalTarget }}
    aria-label={label}
    align="end"
    collisionPadding={8}
    class="w-auto max-h-(--bits-popover-content-available-height) overflow-y-auto p-3">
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
        class="p-0 [--cell-size:clamp(1.75rem,min(10vw,4vh),2.25rem)]" />
    {/if}
    {#if type !== 'date'}
      <div class="flex items-center justify-center gap-1.5 tabular-nums">
        {#each units as unit, index (index)}
          {@const step = index === 1 ? minuteStep : 1}
          {#if index > 0}<span aria-hidden="true" class="text-muted-foreground">:</span>{/if}
          <Select.Root type="single" bind:value={clock[index]}>
            <Select.Trigger aria-label={unit} class="flex-1 min-w-16">{clock[index]}</Select.Trigger>
            <Select.Content class="min-w-16 max-h-52" portalProps={{ to: portalTarget }}>
              <Select.Group>
                {#each Array(index === 0 ? 24 : 60 / step) as _, n (n)}
                  {@const part = String(n * step).padStart(2, '0')}
                  <Select.Item value={part} label={part}>{part}</Select.Item>
                {/each}
              </Select.Group>
            </Select.Content>
          </Select.Root>
        {/each}
      </div>
    {/if}
    <div class="sticky -bottom-3 flex flex-wrap items-center gap-1 border-t bg-popover py-2">
      <Button variant="ghost" size="sm" onclick={() => setDraft(localDateTime(new Date(), seconds))}>
        {type === 'date' ? text.today : text.now}
      </Button>
      {#if !required}
        <Button variant="ghost" size="sm" onclick={() => commit('')}>{text.clear}</Button>
      {/if}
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
