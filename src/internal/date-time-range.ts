import { localDateTime, localTimestamp } from '../utils/local-date-time.js'
import { clockParts } from './date-time-picker.js'

export type RangePreset = { label: string } & ({ hours: number } | { since: 'today' | 'month' })

/** 相对小时按实际经过时间计算；今天和本月按本地日历边界计算。 */
export function presetRange(preset: RangePreset, now: Date, seconds: boolean, minuteStep: number) {
  if (!Number.isFinite(now.getTime())) return undefined
  const [day, time] = localDateTime(now, seconds).split('T')
  const end = `${day}T${clockParts(time, seconds, minuteStep, true).join(':')}`
  const start = new Date(localTimestamp(end, seconds))
  if ('hours' in preset) {
    if (!(preset.hours > 0)) return undefined
    start.setTime(start.getTime() - preset.hours * 3_600_000)
  } else {
    if (preset.since === 'month') start.setDate(1)
    start.setHours(0, 0, 0, 0)
  }
  const result = { start: localDateTime(start, seconds), end }
  if (!Number.isFinite(localTimestamp(result.start, true)) || !Number.isFinite(localTimestamp(result.end, true))) return undefined
  return result
}

export function rangeEndpoint(value: string, fallback: string, seconds: boolean, minuteStep: number) {
  const [date, time] = (Number.isFinite(localTimestamp(value, true)) ? value : fallback).split('T')
  return { date, clock: clockParts(time, seconds, minuteStep) }
}

export function rangeStatus(start?: string, end?: string, min?: string, max?: string, maxRangeMs?: number) {
  const a = localTimestamp(start ?? '', true)
  const b = localTimestamp(end ?? '', true)
  const span = b - a
  if (!Number.isFinite(span)) return { issue: 'invalid', span } as const
  if (span < 0) return { issue: 'order', span } as const
  if ((min && !(a >= localTimestamp(min, true))) || (max && !(b <= localTimestamp(max, true)))) {
    return { issue: 'bounds', span } as const
  }
  if (maxRangeMs !== undefined && !(span <= maxRangeMs)) return { issue: 'tooLong', span } as const
  return { issue: undefined, span }
}

export function formatSpan(ms: number, locale: string) {
  if (!Number.isFinite(ms) || ms < 0) return '—'
  const parts = []
  for (const [unit, size] of [['day', 86400000], ['hour', 3600000], ['minute', 60000], ['second', 1000]] as const) {
    const count = Math.floor(ms / size)
    if (count || (!parts.length && unit === 'second')) {
      parts.push(new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'narrow' }).format(count))
    }
    ms %= size
  }
  return parts.join(' ')
}
