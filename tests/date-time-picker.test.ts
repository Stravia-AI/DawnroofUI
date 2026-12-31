import { expect, test } from 'bun:test'
import { clockParts, pickerSelection, rulerHour, timePresets } from '../src/internal/date-time-picker.js'

test('快捷时刻遵守秒精度与整刻钟步进', () => {
  expect(timePresets(true, 1).map(parts => parts.join(':'))).toEqual(['09:00:00', '12:00:00', '18:00:00', '23:59:59'])
  expect(timePresets(false, 1).at(-1)).toEqual(['23', '59'])
  expect(timePresets(true, 15).at(-1)).toEqual(['23', '45', '00'])
  for (const parts of timePresets(false, 15)) {
    expect(pickerSelection('time', undefined, parts, 15, false)).toBe(parts.join(':'))
  }
  expect(clockParts('16:38:03', true, 15, true)).toEqual(['16', '30', '00'])
  expect(clockParts('16:38:03', true, 15)).toEqual(['16', '30', '03'])
})

test('日照尺按最近刻度定位，拖出两端保持边界值', () => {
  expect(rulerHour(-0.1)).toBe(0)
  expect(rulerHour(0.28)).toBe(6)
  expect(rulerHour(0.51)).toBe(12)
  expect(rulerHour(0.77)).toBe(18)
  expect(rulerHour(1.1)).toBe(23)
})

test('按类型提交本地草稿，缺段、越界或未对齐时拒绝提交', () => {
  const day = '2026-12-31'
  expect(pickerSelection('date', day, [], 1, false)).toBe(day)
  expect(pickerSelection('time', undefined, ['9', '0'], 1, false)).toBe('09:00')
  expect(pickerSelection('datetime', day, ['9', '15', '3'], 15, true)).toBe(`${day}T09:15:03`)
  for (const parts of [['24', '00'], ['12', '17'], ['12', ''], ['12', '60']]) {
    expect(pickerSelection('datetime', day, parts, 15, false)).toBeUndefined()
  }
})
