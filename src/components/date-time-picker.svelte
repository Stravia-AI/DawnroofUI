<script lang="ts">
import { tick } from 'svelte'
import CalendarIcon from '@lucide/svelte/icons/calendar'
import ClockIcon from '@lucide/svelte/icons/clock'
import MinusIcon from '@lucide/svelte/icons/minus'
import PlusIcon from '@lucide/svelte/icons/plus'
import ChevronUpIcon from '@lucide/svelte/icons/chevron-up'
import ChevronDownIcon from '@lucide/svelte/icons/chevron-down'
import { clockParts, pickerSelection, timePresets } from '../internal/date-time-picker.js'
import DaylightRuler from '../internal/daylight-ruler.svelte'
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
const presets = $derived(timePresets(seconds, minuteStep))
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
  active = index
  const { limit, step } = units[index]
  const current = partValid(index) ? Number(clock[index]) : 0
  clock[index] = String((current + direction * step + limit) % limit).padStart(2, '0')
}

function setDraft(source: string, shortcut = false) {
  const [date, time] = source.split('T')
  day = parseDate(date)
  clock = clockParts(time, seconds, minuteStep, shortcut)
}

const selection = $derived(pickerSelection(type, day?.toString(), clock, minuteStep, seconds))

function changeOpen(next: boolean) {
  if (next === open) return
  if (next) {
    active = 0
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
      <div role="group" aria-label={label} class="wing grid content-between gap-1 tabular-nums">
        <div class="flex items-center justify-evenly" dir="ltr">
          <Button variant="ghost" size="icon-sm" class="compact-step" aria-label="− {units[active].label}" onclick={() => adjust(active, -1)}>
            <MinusIcon />
          </Button>
          {#each units as unit, index (index)}
            {@const valid = partValid(index)}
            {#if index > 0}<span aria-hidden="true" class="text-2xl font-light text-muted-foreground">:</span>{/if}
            <div class="part grid justify-items-center" data-active={active === index || undefined}>
              <button type="button" tabindex="-1" aria-label="+ {unit.label}" onclick={() => adjust(index, 1)}>
                <ChevronUpIcon class="size-3.5" />
              </button>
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
                class="h-11 w-13 rounded-md text-center text-[2rem] leading-none font-medium tracking-tight hover:bg-accent data-[active]:bg-brand-soft data-[active]:text-brand focus:outline-2 focus:outline-ring aria-invalid:text-destructive"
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
              <button type="button" tabindex="-1" aria-label="− {unit.label}" onclick={() => adjust(index, -1)}>
                <ChevronDownIcon class="size-3.5" />
              </button>
            </div>
          {/each}
          <Button variant="ghost" size="icon-sm" class="compact-step" aria-label="+ {units[active].label}" onclick={() => adjust(active, 1)}>
            <PlusIcon />
          </Button>
        </div>
        <div class="grid grid-cols-4 gap-1" dir="ltr">
          {#each presets as preset (preset[0])}
            <Button
              size="sm"
              variant="outline"
              aria-pressed={preset.join(':') === clock.join(':')}
              class="bg-background px-0 text-xs aria-pressed:border-brand/40 aria-pressed:bg-brand-soft aria-pressed:text-brand"
              onclick={() => { clock = [...preset]; active = 0 }}>
              {preset.slice(0, 2).join(':')}
            </Button>
          {/each}
        </div>
        <DaylightRuler label={text.hour} bind:hour={() => clock[0], next => { clock[0] = next; active = 0 }} />
      </div>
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
  .wing { min-width: 13rem; min-height: 13.5rem; }
  .part button {
    display: grid;
    place-items: center;
    width: 100%;
    height: 1.5rem;
    border-radius: var(--radius-md);
    color: var(--muted-foreground);
  }
  .wing :global(.compact-step) { display: none; }
  .part button:hover { color: var(--brand); background: var(--brand-soft); }
  @media (hover: hover) {
    .part:not(:hover, :focus-within, [data-active]) button { opacity: 0; }
  }
  @media (min-width: 30rem) {
    :global([data-date-time-picker='datetime']) {
      grid-template-columns: auto auto;
      column-gap: 0.625rem;
    }
    :global([data-date-time-picker='datetime']) .wing {
      border-inline-start: 1px solid var(--border);
      padding-inline: 0.75rem 0.25rem;
      min-width: 14rem;
    }
  }
  @media (width < 30rem) {
    :global([data-date-time-picker='datetime']) { gap: 0.25rem; padding-block: 0.375rem; }
    :global([data-date-time-picker='datetime'] [data-calendar-root]) { --cell-size: 1.625rem; }
    :global([data-date-time-picker='datetime'] [data-calendar-grid-row]) { gap: 0.375rem; }
    :global([data-date-time-picker='datetime']) .wing {
      min-height: 0;
      min-width: 14rem;
      border-top: 1px solid var(--border);
      padding-top: 0.25rem;
    }
    :global([data-date-time-picker='datetime']) .wing :global(.compact-step) { display: inline-flex; }
    :global([data-date-time-picker='datetime']) .part input { width: 2.75rem; height: 2rem; font-size: 1.5rem; }
    :global([data-date-time-picker='datetime']) .part button { display: none; }
    :global([data-date-time-picker='datetime'] [role='slider']) { height: 3.5rem; }
  }
</style>
