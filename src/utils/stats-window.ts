import { localDateTime, localTimestamp } from './local-date-time.js'

export interface StatsWindow {
  startMs: number
  endMs: number
}

export interface StatsRangeValue extends StatsWindow {
  live: boolean
}

export const STATS_QUARTER_MS = 900_000

/** Live windows contain exactly spanMs of base buckets, including the open bucket. */
export function liveStatsWindow(spanMs: number, now = Date.now()): StatsWindow {
  const endMs = Math.floor(now / STATS_QUARTER_MS) * STATS_QUARTER_MS + STATS_QUARTER_MS
  return { startMs: endMs - spanMs, endMs }
}

/** Reject normalization (DST gaps / invalid dates), and every repeated local wall time. */
export function parseLocalStatsDateTime(value: string): number | null {
  const candidate = localTimestamp(value)
  if (!Number.isFinite(candidate) || candidate <= 0 || candidate % STATS_QUARTER_MS !== 0) return null
  // Search absolute instants around the candidate rather than assuming DST changes by one hour.
  // Local offsets can change by half an hour (or a day) and are not fixed over historical ranges.
  for (let delta = -26 * 60; delta <= 26 * 60; delta += 15) {
    if (delta !== 0 && localDateTime(candidate + delta * 60_000) === value) return null
  }
  return candidate
}
