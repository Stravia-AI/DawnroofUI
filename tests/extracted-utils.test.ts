import { expect, test } from 'bun:test'
import { now } from '../src/utils/clock.js'
import { AUTOSCROLL_MAX_SPEED, autoscrollSpeed } from '../src/utils/drag-autoscroll.js'
import { beginPointerDrag, pointerDragInProgress } from '../src/utils/pointer-drag.js'
import { getDataTableLabels } from '../src/utils/data-table-labels.js'
import { isLocalDate, isLocalTime, localDateTime, localTimestamp } from '../src/utils/local-date-time.js'
import { liveStatsWindow, parseLocalStatsDateTime, STATS_QUARTER_MS } from '../src/utils/stats-window.js'
import { parseEnumParam, sameRelativeUrl, withQueryParams } from '../src/utils/url-query-state.js'
import { syncQueryParams } from '../src/utils/url-query-nav.js'
import {
  parseColumnFiltersState, parseFiniteNumber, parseSortingState, readViewState, writeViewState,
} from '../src/utils/view-state-storage.js'
import { virtualSegments, registerVirtualRow } from '../src/utils/virtual-list.js'

test('按连续下标分组，跳过失效键和已越界行，保留远处被选中的独立段', () => {
  const entries = [0, 1, 3, 4, 5].map(index => ({ index, key: String(index), start: index * 24 }))
  const segments = virtualSegments(entries, ['0', '1', '2', '3', 'changed'], String, () => 'a')
  expect(segments.map(s => s.rows.map(row => row.index))).toEqual([[0, 1], [3]])
  expect(segments[1].start).toBe(72)
  expect(segments[0].key).not.toBe(segments[1].key)
  const split = virtualSegments(entries, ['0', '1', '2', '3', '4'], String, item => item === '4' ? 'a#1' : 'a')
  expect(new Set(split.map(s => s.key)).size).toBe(3)
})

test('虚拟行登记异常也要还原测量选项', () => {
  const options = { useCachedMeasurements: false }
  const virtualizer = { options, measureElement() {
    expect(options.useCachedMeasurements).toBe(true)
    throw Error('measurement')
  } }
  expect(() => registerVirtualRow(virtualizer as unknown as Parameters<typeof registerVirtualRow>[0], {} as HTMLElement)).toThrow('measurement')
  expect(options.useCachedMeasurements).toBe(false)
})

test('本地时间拒绝日期溢出、部分输入；秒级允许省略秒', () => {
  expect(isLocalDate('2024-02-29')).toBe(true)
  expect(isLocalDate('2025-02-29')).toBe(false)
  expect(isLocalTime('24:00')).toBe(false)
  expect(isLocalTime('09:31:15')).toBe(false)
  expect(isLocalTime('09:31:15', true)).toBe(true)
  expect(isLocalTime('09:31', true)).toBe(true)
  expect(localTimestamp('2024-02-29T12:')).toBeNaN()
  expect(localDateTime(localTimestamp('2024-02-29T12:01:12', true), true)).toBe('2024-02-29T12:01:12')
  expect(localDateTime(null)).toBe('')
})

test('日期时间确认拒绝纽约春季跳过的本地时刻，统计窗口也拒绝秋季重复时刻', () => {
  const tz = process.env.TZ
  try {
    process.env.TZ = 'America/New_York'
    expect(localTimestamp('2026-03-08T02:30')).toBeNaN()
    expect(localTimestamp('2026-03-08T03:30')).toBeFinite()
    expect(parseLocalStatsDateTime('2026-11-01T01:30')).toBeNull()
  } finally {
    if (tz === undefined) delete process.env.TZ
    else process.env.TZ = tz
  }
})

test('实时窗口包含当前刻钟，自定义范围必须在刻钟边界', () => {
  const q = STATS_QUARTER_MS
  expect(liveStatsWindow(4 * q, 8 * q)).toEqual({ startMs: 5 * q, endMs: 9 * q })
  expect(parseLocalStatsDateTime(localDateTime(0))).toBe(0)
  expect(parseLocalStatsDateTime(localDateTime(-q))).toBeNull()
  expect(parseLocalStatsDateTime('2025-01-01T10:14')).toBeNull()
  expect(parseLocalStatsDateTime('2025-01-01T10:15')).toBe(localTimestamp('2025-01-01T10:15'))
  const start = Date.now()
  expect(now()).toBeGreaterThanOrEqual(start)
})

test('查询同步保留路径、无关参数与片段，不重复导航，路由策略由调用方注入', async () => {
  const url = new URL('https://example.test/base/list?tab=a&page=3#end')
  expect(parseEnumParam(url.searchParams, 'tab', ['b', 'c'], 'b')).toBe('b')
  const next = withQueryParams(url, { page: null, tab: 'a', q: 'a&b' }, { tab: 'a' })
  expect(next.href).toBe('https://example.test/base/list?q=a%26b#end')
  expect(sameRelativeUrl(next, url)).toBe(false)
  const calls: boolean[] = []
  const navigate = (target: URL, { replace }: { replace: boolean }) => {
    calls.push(replace)
    expect(target.pathname).toBe('/base/list')
    expect(target.hash).toBe('#end')
  }
  await syncQueryParams(url, { page: '3' }, navigate)
  await syncQueryParams(url, { page: '' }, navigate)
  await syncQueryParams(url, { tab: 'b' }, navigate, { replace: false })
  expect(calls).toEqual([true, false])
  expect(url.search).toBe('?tab=a&page=3')
})

test('相同参数与删除不存在的键不触发重编码，重复键仍需合并，忽略继承的默认值', async () => {
  const current = new URL('https://example.test/?q=a%20b&sort=asc')
  let calls = 0
  await syncQueryParams(current, { sort: 'asc', page: null }, () => { calls++ })
  expect(calls).toBe(0)
  const defaults = Object.create({ sort: 'desc' })
  expect(withQueryParams(current, { sort: 'desc' }, defaults).searchParams.get('sort')).toBe('desc')
  current.searchParams.append('sort', 'desc')
  expect(withQueryParams(current, { sort: 'asc' }).searchParams.getAll('sort')).toEqual(['asc'])
})

test('视图存储拒绝坏数据和旧版本，列白名单过滤失效项', () => {
  let raw = '{'
  const store = { getItem: () => raw, setItem: (_: string, value: string) => { raw = value }, removeItem: () => {} }
  expect(readViewState('x', parseFiniteNumber, store)).toBeUndefined()
  raw = '{"version":0,"state":42}'
  expect(readViewState('x', parseFiniteNumber, store)).toBeUndefined()
  writeViewState('x', 42, store)
  expect(readViewState('x', parseFiniteNumber, store)).toBe(42)
  expect(parseSortingState([{ id: 'old', desc: true }], ['new'])).toEqual([])
  expect(parseSortingState([{ id: 'new', desc: 0 }])).toBeUndefined()
  expect(parseColumnFiltersState([{ id: 'x', value: 2 }])).toEqual([{ id: 'x', value: 2 }])
  expect(parseColumnFiltersState([{ id: 'x' }])).toBeUndefined()
  expect(parseColumnFiltersState([Object.assign(Object.create({ value: 2 }), { id: 'x' })])).toBeUndefined()
  expect(() => writeViewState('x', 1, { ...store, setItem: () => { throw Error('quota') } })).not.toThrow()
})

test('小滚动容器保留中间静止区；非主指针、鼠标右键不启动拖拽', () => {
  expect(autoscrollSpeed(-1, 0, 40)).toBe(-AUTOSCROLL_MAX_SPEED)
  expect(autoscrollSpeed(35, 0, 40)).toBe(AUTOSCROLL_MAX_SPEED / 2)
  expect(autoscrollSpeed(20, 0, 40)).toBe(0)
  expect(autoscrollSpeed(20, 20, 20)).toBe(0)
  for (const input of [{ isPrimary: false }, { isPrimary: true, pointerType: 'mouse', button: 2 }]) {
    beginPointerDrag(input as PointerEvent, {} as Parameters<typeof beginPointerDrag>[1])
    expect(pointerDragInProgress()).toBe(false)
  }
})

test('表格文案覆盖回调且不改写默认值', () => {
  const custom = getDataTableLabels({ columns: '列', sortAscending: name => `升序 ${name}` })
  expect(custom.sortAscending('时长')).toBe('升序 时长')
  expect(custom.filterMatchMode('between')).toBe('Between')
  expect(getDataTableLabels().columns).toBe('Columns')
})
