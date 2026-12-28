import { expect, test } from 'bun:test'
import { clampWidth, keyboardWidth } from '../src/utils/inspector'
import { formatMetric, metricBucket } from '../src/utils/metrics'

test('指标区分负数、小数、零与缺失值', () => {
  for (const n of [-12.4, 0.85, 0, 0.00001]) expect(formatMetric(n)).toBe(n.toLocaleString(undefined, { maximumFractionDigits: 20 }))
  for (const n of [NaN, Infinity, -Infinity, null, undefined]) expect(formatMetric(n)).toBe('—')
  expect(formatMetric('14%')).toBe('14%')
})

test('常见项数使用可整除的专用分桶', () => {
  for (const n of [2, 3, 4, 6, 8, 9]) expect(metricBucket(n)).toBe(n)
  expect(metricBucket(5)).toBe('auto')
})

test('右侧检查器向左增宽，快捷键和指针遵循同一边界', () => {
  const key = (name: string, shift = false) => keyboardWidth(name, shift, 400, 360, 430)
  expect(key('ArrowLeft')).toBe(408)
  expect(key('ArrowRight')).toBe(392)
  expect(key('ArrowLeft', true)).toBe(430)
  expect(key('ArrowRight', true)).toBe(360)
  expect(key('Home')).toBe(360)
  expect(key('End')).toBe(430)
  expect(key('Tab')).toBeUndefined()
  expect(clampWidth(300, 360, 430)).toBe(360)
  expect(clampWidth(450, 360, 430)).toBe(430)
})
