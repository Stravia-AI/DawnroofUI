<script lang="ts">
import { DateFormatter, getLocalTimeZone, type DateValue } from '@internationalized/date'
import CalendarMonthSelect from './calendar-month-select.svelte'
import CalendarYearSelect from './calendar-year-select.svelte'
import type { Calendar } from 'bits-ui'

let {
  captionLayout,
  months,
  monthFormat,
  years,
  yearFormat,
  month,
  locale,
  placeholder = $bindable(),
  monthIndex = 0,
}: {
  captionLayout: 'dropdown' | 'dropdown-months' | 'dropdown-years' | 'label'
  months: Calendar.MonthSelectProps['months']
  monthFormat: Calendar.MonthSelectProps['monthFormat']
  years: Calendar.YearSelectProps['years']
  yearFormat: Calendar.YearSelectProps['yearFormat']
  month: DateValue
  placeholder: DateValue | undefined
  locale: string
  monthIndex: number
} = $props()

const date = $derived(month.toDate(getLocalTimeZone()))
const formatter = $derived(new DateFormatter(locale, {
  year: typeof yearFormat === 'function' ? 'numeric' : yearFormat,
  month: typeof monthFormat === 'function' ? 'long' : monthFormat,
}))
const yearFirst = $derived(formatter.formatToParts(date).find(part => part.type === 'year' || part.type === 'month')?.type === 'year')

function formatYear(date: DateValue) {
  const dateObj = date.toDate(getLocalTimeZone())
  if (typeof yearFormat === 'function') return yearFormat(dateObj.getFullYear())
  return new DateFormatter(locale, { year: yearFormat }).format(dateObj)
}

function formatMonth(date: DateValue) {
  const dateObj = date.toDate(getLocalTimeZone())
  if (typeof monthFormat === 'function') return monthFormat(dateObj.getMonth() + 1)
  return new DateFormatter(locale, { month: monthFormat }).format(dateObj)
}
</script>

{#snippet MonthSelect()}
  <CalendarMonthSelect
    {months}
    {monthFormat}
    value={month.month}
    onchange={(e: Event & { currentTarget: HTMLSelectElement }) => {
      if (!placeholder) return
      const v = Number.parseInt(e.currentTarget.value)
      const newPlaceholder = placeholder.set({ month: v })
      placeholder = newPlaceholder.subtract({ months: monthIndex })
    }} />
{/snippet}

{#snippet Year()}
  {#if captionLayout === 'dropdown' || captionLayout === 'dropdown-years'}
    <CalendarYearSelect {years} {yearFormat} value={month.year} />
  {:else}
    {formatYear(month)}
  {/if}
{/snippet}

{#if captionLayout === 'label' && typeof monthFormat !== 'function' && typeof yearFormat !== 'function'}
  {formatter.format(date)}
{:else}
  {#if yearFirst}{@render Year()}{/if}
  {#if captionLayout === 'dropdown' || captionLayout === 'dropdown-months'}
    {@render MonthSelect()}
  {:else}
    {formatMonth(month)}
  {/if}
  {#if !yearFirst}{@render Year()}{/if}
{/if}
