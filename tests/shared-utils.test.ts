import { expect, test } from 'bun:test'
import { boundedHead, boundedTail } from '../src/utils/bounded-text.js'
import { keyLabeler } from '../src/utils/key-label.js'
import { idNameOption } from '../src/utils/search-combobox.js'
import { safeGetStorage, safeRemoveStorage, safeSetStorage } from '../src/utils/storage.js'
import { createUuid } from '../src/utils/uuid.js'

test('头尾截断保留代理对，尾窗避开组合字素', () => {
  expect(boundedHead('a😀b', 2)).toBe('a')
  expect(boundedTail('a😀b', 2)).toBe('b')
  expect(boundedTail('e\u0301x', 2)).toBe('x')
  expect(boundedTail('中'.repeat(60) + '\n好', 12)).toHaveLength(12)
  expect(boundedHead('hello', -1)).toBe('')
})

test('重名附带 ID，未命名或名称与 ID 相同时只显示 ID', () => {
  const items = ['A', 'B', 'A', ''].map((name, i) => ({ id: String(i), name }))
  expect(items.map(keyLabeler(items, x => x.name, x => x.id))).toEqual(['A · 0', 'B', 'A · 2', '3'])
  expect(idNameOption({ id: 'ab', name: ' A ' })).toEqual({ label: 'A', detail: 'ab', value: 'ab' })
  for (const name of [null, undefined, '  ', 'ab']) {
    expect(idNameOption({ id: 'ab', name })).toEqual({ label: 'ab', value: 'ab', technical: true })
  }
})

test('UUID v4 格式与唯一性', () => {
  const id = createUuid()
  expect(id).toMatch(/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i)
  expect(id).not.toBe(createUuid())
})

test('存储可用时读写，访问被拒绝时返回空值或失败标记', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'window')
  const map = new Map<string, string>()
  let denied = false
  const localStorage = { getItem: (k: string) => map.get(k) ?? null, setItem: map.set.bind(map), removeItem: map.delete.bind(map) }
  try {
    Object.defineProperty(globalThis, 'window', { configurable: true, value: {
      get localStorage() {
        if (denied) throw new DOMException('blocked', 'SecurityError')
        return localStorage
      },
    } })
    expect(safeSetStorage('mode', 'dark')).toBe(true)
    expect(safeGetStorage('mode')).toBe('dark')
    expect(safeRemoveStorage('mode')).toBe(true)
    expect(safeGetStorage('mode')).toBeNull()
    denied = true
    expect(safeGetStorage('mode')).toBeNull()
    expect(safeSetStorage('mode', 'system')).toBe(false)
    expect(safeRemoveStorage('mode')).toBe(false)
  } finally {
    if (original) Object.defineProperty(globalThis, 'window', original)
    else Reflect.deleteProperty(globalThis, 'window')
  }
})
