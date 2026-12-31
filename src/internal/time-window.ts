import { localDateTime, localTimestamp } from '../utils/local-date-time.js'
import type { StatsRangeValue } from '../utils/stats-window.js'
import { alignedEnd, rangeStatus } from './date-time-range.js'

export interface WindowLimits {
  seconds: boolean
  minuteStep: 1 | 15
  min?: string
  max?: string
  maxRangeMs?: number
}

/** 快捷项、回到实时、翻页共用同一精度和边界。不能精确表示的窗口不静默缩短。 */
export function timeWindow(durationMs: number, now: number, limits: WindowLimits, page?: { range: StatsRangeValue; direction: -1 | 1 }) {
  const { seconds, minuteStep, min, max, maxRangeMs } = limits
  const edge = max ? Math.min(now, localTimestamp(max, true)) : now
  if (!Number.isSafeInteger(durationMs) || durationMs <= 0) return undefined
  const boundary = localTimestamp(alignedEnd(new Date(edge), seconds, minuteStep), true)
  let endMs = boundary
  if (page) {
    const { range, direction } = page
    if (direction === 1 && (range.live || range.endMs >= boundary)) return undefined
    // 宿主刷新实时值时可能直接传 Date.now()，翻页前消除秒以下的尾数。
    const current = range.live ? boundary : range.endMs
    endMs = Math.min(boundary, current + direction * durationMs)
  }
  const startMs = endMs - durationMs
  const start = localDateTime(startMs, seconds)
  const end = localDateTime(endMs, seconds)
  if (localTimestamp(start, true) !== startMs || localTimestamp(end, true) !== endMs) return undefined
  if ([start, end].some(value => Number(value.slice(14, 16)) % minuteStep)) return undefined
  if (rangeStatus(start, end, min, max, maxRangeMs).issue) return undefined
  return { startMs, endMs, live: endMs === boundary }
}
