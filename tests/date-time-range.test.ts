import { expect, test } from 'bun:test'
import { formatSpan, presetRange, rangeEndpoint, rangeStatus } from '../src/internal/date-time-range.js'
import { pickerSelection } from '../src/internal/date-time-picker.js'

const start = '2026-12-31T23:45'
const end = '2027-01-01T00:00:01'

test('区间跨年按本地毫秒计算，起止与跨度上限均可取等', () => {
  expect(rangeStatus(start, end, start, end, 901000)).toEqual({ span: 901000, issue: undefined })
  expect(rangeStatus(start, start).span).toBe(0)
  expect(rangeStatus(start, end, start, end, 900000).issue).toBe('tooLong')
  expect(rangeStatus(end, start).issue).toBe('order')
  expect(rangeStatus(start, end, end).issue).toBe('bounds')
  expect(rangeStatus(start, end, undefined, start).issue).toBe('bounds')
  expect(rangeStatus(start, end, '2026-02-29T00:00').issue).toBe('bounds')
  expect(rangeStatus(start, '').issue).toBe('invalid')
  expect(rangeStatus(undefined, end).issue).toBe('invalid')
  expect(formatSpan(901000, 'en-US')).toBe('15m 1s')
  expect(formatSpan(-1, 'en-US')).toBe('—')
})

test('相对预设向下对齐，日历预设取本地零点，不修改传入时间', () => {
  const now = new Date(2027, 0, 2, 4, 44, 35)
  expect(presetRange({ hours: 6, label: '' }, now, true, 15)).toEqual({ start: '2027-01-01T22:30:00', end: '2027-01-02T04:30:00' })
  expect(presetRange({ since: 'month', label: '' }, now, false, 1)).toEqual({ start: '2027-01-01T00:00', end: '2027-01-02T04:44' })
  expect(presetRange({ since: 'today', label: '' }, now, true, 1)).toEqual({ start: '2027-01-02T00:00:00', end: '2027-01-02T04:44:35' })
  expect(presetRange({ hours: Infinity, label: '' }, now, false, 1)).toBeUndefined()
  expect(presetRange({ hours: -1, label: '' }, now, false, 1)).toBeUndefined()
})

test('范围草稿与单点共用分段校验，已有秒保留、缺省秒补零', () => {
  const point = rangeEndpoint('2027-01-01T12:59:19', start, true, 15)
  expect(point.clock).toEqual(['12', '45', '19'])
  expect(pickerSelection('datetime', point.date, point.clock, 15, true)).toBe('2027-01-01T12:45:19')
  expect(pickerSelection('datetime', point.date, ['12', '49'], 15, false)).toBeUndefined()
  expect(rangeEndpoint('invalid', start, true, 1).clock).toEqual(['23', '45', '00'])
  expect(rangeEndpoint(end, start, false, 1).clock).toEqual(['00', '00'])
})
