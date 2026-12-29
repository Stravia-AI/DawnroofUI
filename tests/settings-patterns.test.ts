import { expect, test } from 'bun:test'
import { searchSettings } from '../src/utils/settings-search'
import { formatMetric } from '../src/utils/metrics'

const items = [
  { id: 'timeout', label: '上游超时', sectionId: 'alerts', sectionLabel: '异常通知', keywords: ['Timeout'] },
  { id: 'retention', label: '保存时长', sectionId: 'logs', description: '保留 7 天', keywords: ['日志', 'Retention'] },
] as const

test('设置搜索跨分类匹配标题、分类、说明及关键字，忽略大小写与首尾空格', () => {
  for (const term of ['超时', '通知', ' TIMEout ']) expect(searchSettings(items, term)).toEqual([items[0]])
  for (const term of ['保留', '日志', 'retention']) expect(searchSettings(items, term)).toEqual([items[1]])
  expect(searchSettings(items, '时')).toEqual([...items])
})

test('设置搜索空词和未命中不返回条目', () => {
  for (const term of ['', '  ', 'unknown']) expect(searchSettings(items, term)).toEqual([])
})

test('分格摘要复用指标格式，缺失与零值可区分', () => {
  expect(formatMetric(null)).toBe('—')
  expect(formatMetric(undefined)).toBe('—')
  expect(formatMetric(0)).toBe('0')
  expect(formatMetric('3 / 6')).toBe('3 / 6')
})
