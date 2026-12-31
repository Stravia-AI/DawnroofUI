<script lang="ts">
import { tick } from 'svelte'
import CalendarIcon from '@lucide/svelte/icons/calendar'
import ClockIcon from '@lucide/svelte/icons/clock'
import MinusIcon from '@lucide/svelte/icons/minus'
import PlusIcon from '@lucide/svelte/icons/plus'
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
let active = $state(0)
const units = $derived([
  { label: text.hour, limit: 24, step: 1 },
  { label: text.minute, limit: 60, step: minuteStep },
  { label: text.second, limit: 60, step: 1 },
].slice(0, seconds ? 3 : 2))

function partValid(index: number) {
  const part = clock[index]
  const { limit, step } = units[index]
  return /^\d{1,2}$/.test(part) && Number(part) < limit && Number(part) % step === 0
}

function adjust(index: number, direction: 1 | -1) {
  const { limit, step } = units[index]
  const current = partValid(index) ? Number(clock[index]) : 0
  clock[index] = String((current + direction * step + limit) % limit).padStart(2, '0')
}

function setDraft(source: string) {
  const [date, time] = source.split('T')
  day = parseDate(date)
  clock = time.split(':')
  clock[1] = String(Math.floor(Number(clock[1]) / minuteStep) * minuteStep).padStart(2, '0')
  if (seconds) clock[2] ??= '00'
}

const selection = $derived.by(() => {
  if (type !== 'date' && !units.every((_, i) => partValid(i))) return undefined
  const time = clock.map(part => part.padStart(2, '0')).join(':')
  if (type === 'time') return isLocalTime(time, seconds) ? time : undefined
  if (!day) return undefined
  if (type === 'date') return day.toString()
  const candidate = `${day}T${time}`
  return Number.isFinite(localTimestamp(candidate, seconds)) ? candidate : undefined
})

function changeOpen(next: boolean) {
  if (next === open) return
  if (next) {
    active = 0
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
        class="p-0 [--cell-size:var(--picker-cell)] [&_div:has(>[data-calendar-header])]:gap-1 [&_tbody_tr]:mt-0.5" />
    {/if}
    {#if type !== 'date'}
      <div role="group" aria-label={label} class="flex min-w-49 items-center justify-between gap-1 rounded-lg border border-input bg-card p-0.5 tabular-nums">
        <Button variant="ghost" size="icon-sm" aria-label="− {units[active].label}" onclick={() => adjust(active, -1)}>
          <MinusIcon />
        </Button>
        {#each units as unit, index (index)}
          {@const valid = partValid(index)}
          {#if index > 0}<span aria-hidden="true" class="text-muted-foreground">:</span>{/if}
          <input
            role="spinbutton"
            inputmode="numeric"
            maxlength="2"
            autocomplete="off"
            aria-label={unit.label}
            aria-valuemin={0}
            aria-valuemax={unit.limit - unit.step}
            aria-valuenow={valid ? Number(clock[index]) : undefined}
            aria-invalid={!valid}
            data-active={active === index || undefined}
            class="h-7 w-8 rounded-md text-center text-base font-medium hover:bg-accent data-[active]:bg-brand-soft data-[active]:text-brand focus:outline-2 focus:outline-ring aria-invalid:text-destructive"
            bind:value={clock[index]}
            onfocus={event => { active = index; event.currentTarget.select() }}
            onclick={event => event.currentTarget.select()}
            onblur={() => { if (valid) clock[index] = clock[index].padStart(2, '0') }}
            onkeydown={async event => {
              if (event.isComposing) return
              if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
                event.preventDefault()
                const field = event.currentTarget
                adjust(index, event.key === 'ArrowUp' ? 1 : -1)
                await tick()
                field.select()
              } else if (event.key === 'Enter') {
                event.preventDefault()
                if (selection !== undefined) commit(selection)
              }
            }} />
        {/each}
        <Button variant="ghost" size="icon-sm" aria-label="+ {units[active].label}" onclick={() => adjust(active, 1)}>
          <PlusIcon />
        </Button>
      </div>
    {/if}
    <div class="flex flex-wrap items-center gap-1 border-t pt-1.5">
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

<style>
  :global([data-date-time-picker]) {
    /* 扣除时间条、操作栏、星期与间距后，表头和六周均分剩余高度。 */
    --picker-cell: clamp(1.75rem, (var(--bits-popover-content-available-height, 100dvh) - 8.5rem) / 7, 2rem);
  }

  @media (min-width: 34rem) and (max-height: 44rem) {
    :global([data-date-time-picker='datetime']) {
      grid-template-columns: auto auto;
      grid-template-rows: 1fr 1fr;
      column-gap: 1rem;
    }
    :global([data-date-time-picker='datetime'] > [data-calendar-root]) { grid-row: span 2; }
    :global([data-date-time-picker='datetime']) > [role='group'] { align-self: end; }
    :global([data-date-time-picker='datetime']) > :last-child { align-self: start; }
  }
</style>
