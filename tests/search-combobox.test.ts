import { expect, test } from 'bun:test'
import { consumeCompositionKey } from '../src/utils/composition-key.js'
import { canCreate, filterAndGroupOptions, formatMultiSummary } from '../src/utils/search-combobox.js'

const options = [
  { value: 'a', label: 'Alpha', group: 'One', keywords: ['first'] },
  { value: 'b', label: 'Beta', detail: 'second', group: 'Two', disabled: true },
  { value: 'id-3', label: 'Gamma', group: 'One' },
  { value: 'd', label: 'Delta' },
]

test('输入法标志锁、isComposing 和 229 均拦截确认键，普通按键交给列表', () => {
  for (const [composing, isComposing, keyCode] of [[true, false, 13], [false, true, 13], [false, false, 229]] as const) {
    let stopped = false
    let prevented = false
    const event = {
      key: 'Enter', isComposing, keyCode,
      stopPropagation() { stopped = true },
      preventDefault() { prevented = true },
    } as KeyboardEvent
    expect(consumeCompositionKey(event, composing)).toBe(true)
    expect(stopped && prevented).toBe(true)
    prevented = false
    expect(consumeCompositionKey({ ...event, key: 'ArrowDown' }, composing)).toBe(true)
    expect(prevented).toBe(false)
  }
  expect(consumeCompositionKey({ key: 'Enter', keyCode: 13 } as KeyboardEvent)).toBe(false)
})

test('同名组按首次出现顺序合并并保留无组项', () => {
  expect(filterAndGroupOptions(options, ' ')).toEqual([
    { heading: 'One', items: [options[0], options[2]] },
    { heading: 'Two', items: [options[1]] },
    { heading: '', items: [options[3]] },
  ])
})

test('过滤名称、值、关键词、详情，保留禁用项并移除空组', () => {
  for (const [query, index] of [[' ALPHA ', 0], ['id-3', 2], ['FIRST', 0], ['second', 1]] as const) {
    const result = filterAndGroupOptions(options, query)
    const matches = result.flatMap((group) => group.items)
    expect(matches).toEqual([options[index]])
    expect(result.every((group) => group.items.length)).toBe(true)
  }
  expect(filterAndGroupOptions(options, 'missing')).toEqual([])
  expect(filterAndGroupOptions(options, 'fırst', 'tr')).toEqual([])
})

test('新建忽略空白和大小写，精确匹配名称或值时禁止新建', () => {
  for (const query of [' ', 'a', ' ALPHA ', 'Beta']) expect(canCreate(options, query)).toBe(false)
  for (const query of ['Alph', 'first', 'new']) expect(canCreate(options, query)).toBe(true)
  expect(canCreate([{ value: '1', label: 'I' }], 'ı', 'tr')).toBe(false)
})

test('多选摘要：占位、单项、双项、计数与宿主文案', () => {
  expect(formatMultiSummary([], options, 'Choose')).toBe('Choose')
  expect(formatMultiSummary(['a'], options, '')).toEqual(['Alpha'])
  expect(formatMultiSummary(['b', 'removed'], options, '')).toEqual(['Beta', 'removed'])
  expect(formatMultiSummary(['a', 'b', 'c'], options, '')).toBe('3 selected')
  expect(formatMultiSummary(['a', 'b', 'c'], options, '', (n) => `已选 ${n}`)).toBe('已选 3')
})
