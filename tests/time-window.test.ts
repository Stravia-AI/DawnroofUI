import { expect, test } from 'bun:test'
import { timeWindow, type WindowLimits } from '../src/internal/time-window.js'

const minute = 60_000
const now = new Date(2026, 11, 31, 22, 44, 38, 785).getTime()
const logs: WindowLimits = { seconds: true, minuteStep: 1, maxRangeMs: 1440 * minute }

test('快捷窗口立即进入实时，按秒截断当前时间，保留实际跨度', () => {
  for (const duration of [5, 10, 15, 60, 1440]) {
    expect(timeWindow(duration * minute, now, logs)).toEqual({
      live: true, startMs: now - 785 - duration * minute, endMs: now - 785,
    })
  }
  for (const ms of [0, -1, NaN, Infinity, 1001, logs.maxRangeMs! + 1000]) {
    expect(timeWindow(ms, now, logs)).toBeUndefined()
  }
})

test('向前后平移一个窗口，抵达实时边界不再前进', () => {
  const span = 5 * minute
  const range = timeWindow(span, now, logs)!
  expect(timeWindow(span, now, logs, { range, direction: 1 })).toBeUndefined()
  const previous = timeWindow(span, now, logs, { range, direction: -1 })!
  const raw = { live: true, startMs: now - span, endMs: now }
  expect(timeWindow(span, now, logs, { range: raw, direction: -1 })).toEqual(previous)
  expect(previous).toEqual({ live: false, startMs: range.startMs - span, endMs: range.startMs })
  expect(timeWindow(span, now, logs, { range: previous, direction: 1 })).toEqual(range)
  const offset = { ...previous, endMs: previous.endMs + 1000, startMs: previous.startMs + 1000 }
  expect(timeWindow(span, now, logs, { range: offset, direction: 1 })).toEqual(range)
  expect(timeWindow(span, now, { ...logs, min: '2026-12-31T22:39' }, { range, direction: -1 })).toBeUndefined()
})

test('统计窗口对齐最近整刻，服从更早的 max，不截短不合步长的预设', () => {
  const stats: WindowLimits = { seconds: false, minuteStep: 15 }
  const endMs = new Date(2026, 11, 31, 22, 30).getTime()
  expect(timeWindow(15 * minute, now, stats)).toEqual({ live: true, startMs: endMs - 15 * minute, endMs })
  expect(timeWindow(5 * minute, now, stats)).toBeUndefined()
  expect(timeWindow(365 * 1440 * minute, now, { ...stats, max: '2026-12-31T22:28' })?.endMs).toBe(endMs - 15 * minute)
  expect(timeWindow(15 * minute, now, { ...stats, max: 'invalid' })).toBeUndefined()
})
