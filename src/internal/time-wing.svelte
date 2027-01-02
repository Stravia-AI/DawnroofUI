<script lang="ts">
import { tick } from 'svelte'
import MinusIcon from '@lucide/svelte/icons/minus'
import PlusIcon from '@lucide/svelte/icons/plus'
import ChevronUpIcon from '@lucide/svelte/icons/chevron-up'
import ChevronDownIcon from '@lucide/svelte/icons/chevron-down'
import { Button } from '../ui/button/index.js'
import { timePresets, type RulerRange } from './date-time-picker.js'
import DaylightRuler from './daylight-ruler.svelte'

let { label, text, seconds, minuteStep, clock = $bindable(), onenter, oninputfocus, liveClocks, range }: {
  label: string
  text: { hour: string; minute: string; second: string }
  seconds: boolean
  minuteStep: 1 | 15
  clock: string[]
  onenter?: () => void
  oninputfocus?: () => void
  liveClocks?: Record<'start' | 'end', string[]>
  range?: RulerRange
} = $props()

function setPart(index: number, value: string) {
  clock = clock.map((part, i) => i === index ? value : part)
}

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
  setPart(index, String((current + direction * step + limit) % limit).padStart(2, '0'))
}
</script>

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
          bind:value={() => clock[index], next => setPart(index, next)}
          onfocus={event => { oninputfocus?.(); active = index; event.currentTarget.select() }}
          onclick={event => event.currentTarget.select()}
          onblur={() => { if (valid && clock[index].length === 1) setPart(index, clock[index].padStart(2, '0')) }}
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
              onenter?.()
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
  <DaylightRuler label={text.hour} {range} {liveClocks} bind:hour={() => clock[0], next => { setPart(0, next); active = 0 }} />
</div>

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
    :global([data-date-time-picker='datetime']) .wing {
      border-inline-start: 1px solid var(--border);
      padding-inline: 0.75rem 0.25rem;
      min-width: 14rem;
    }
  }
  :global([data-date-time-range-picker]) .wing {
    min-height: 13.375rem;
    border-inline-start: 1px solid var(--border);
    padding-inline: .75rem .5rem;
  }
  @media (width < 36rem) {
    :global([data-date-time-range-picker]) .wing { min-height: 0; border: 0; border-top: 1px solid var(--border); padding: .25rem 0 0; }
    :global([data-date-time-range-picker]) .wing :global(.compact-step) { display: inline-flex; }
    :global([data-date-time-range-picker]) .part input { width: 2.75rem; height: 2rem; font-size: 1.5rem; }
    :global([data-date-time-range-picker]) .part button { display: none; }
  }
  @media (width < 30rem) {
    :global([data-date-time-picker='datetime']) .wing {
      min-height: 0;
      min-width: 14rem;
      border-top: 1px solid var(--border);
      padding-top: 0.25rem;
    }
    :global([data-date-time-picker='datetime']) .wing :global(.compact-step) { display: inline-flex; }
    :global([data-date-time-picker='datetime']) .part input { width: 2.75rem; height: 2rem; font-size: 1.5rem; }
    :global([data-date-time-picker='datetime']) .part button { display: none; }
  }
</style>
