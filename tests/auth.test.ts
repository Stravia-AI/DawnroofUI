import { expect, test } from 'bun:test'
import { isQrDataUrl } from '../src/internal/qr-data-url.js'
import { secondsUntil, taskFailure, TaskRunner } from '../src/internal/task-runner.js'
import { backspaceIndex, cellIndex, cleanCode } from '../src/ui/otp-input/code.js'

test('整段粘贴过滤分隔符、保留前导零并截断；文本模式保留字母', () => {
  expect(cleanCode('48 29-13', 6)).toBe('482913')
  expect(cleanCode('0a1 2-34中567', 6)).toBe('012345')
  expect(cleanCode('AB-c 123', 4, 'text')).toBe('ABc1')
  expect(cellIndex(-1, 6)).toBe(0)
  expect(cellIndex(3, 6)).toBe(3)
  expect(cellIndex(6, 6)).toBe(5)
})

test('二维码只接受限定格式的本地图片数据', () => {
  for (const type of ['png', 'svg+xml', 'webp', 'jpeg']) {
    expect(isQrDataUrl(`data:image/${type};base64,PHN2Zy8+`)).toBe(true)
  }
  for (const value of ['http://example.org', 'https://example.org', 'javascript:void(0)',
    'data:text/html;base64,AAAA', 'data:image/gif;base64,AAAA', 'data:image/png;base64,',
    'data:image/svg+xml,<svg/>', 'data:image/png;base64,A#==', 'data:image/png;base64,A', null]) {
    expect(isQrDataUrl(value)).toBe(false)
  }
})

test('限流优先采用绝对截止时间，剩余不足一秒时仍禁用', () => {
  const now = Date.parse('2026-01-01T00:00:00Z')
  const { deadline } = taskFailure({ status: 429, retryAt: '2026-01-01T00:00:05Z', retryAfterMs: 300 }, now)
  expect(secondsUntil(deadline, now)).toBe(5)
  expect(secondsUntil(deadline, now + 4999)).toBe(1)
  expect(secondsUntil(deadline, now + 5100)).toBe(0)
  expect(taskFailure({ status: 429, retryAt: 'bad', retryAfterMs: 1234 }, now).deadline).toBe(now + 1234)
  expect(taskFailure({ status: 429 }, now).deadline).toBe(now + 60000)
  expect(taskFailure(null)).toEqual({ status: 0, deadline: 0 })
})

test('退格只清除当前非空格，空格才回退', () => {
  expect(backspaceIndex([...('482913')], 5)).toBe(5)
  expect(backspaceIndex(['4', '8', '2', '9', '1', ''], 5)).toBe(4)
  expect(backspaceIndex([''], 0)).toBe(0)
})

test('限流时间无效时使用有效延迟或默认值，过期且无延迟时提示错误', async () => {
  const now = Date.now()
  for (const retryAt of [-1, 0, now - 1, now]) {
    expect(taskFailure({ status: 429, retryAt, retryAfterMs: 500 }, now).deadline).toBe(now + 500)
  }
  for (const retryAt of [-1, 0, undefined]) {
    expect(taskFailure({ status: 429, retryAt, retryAfterMs: 0 }, now).deadline).toBe(now + 60_000)
  }
  const state = initial()
  const task = new TaskRunner(state, { errorMessage: () => '请稍后重试' })
  await task.run(async () => { throw { status: 429, retryAt: now - 1000, retryAfterMs: 0 } })
  expect(state.cooldownSeconds).toBe(0)
  expect(state.error).toBe('请稍后重试')
})

function initial() {
  return { busy: false, status: 0, error: '', cooldownSeconds: 0 }
}

test('防重、取消后忽略旧失败，销毁时中止新任务', async () => {
  const state = initial()
  const task = new TaskRunner(state)
  const signals: AbortSignal[] = []
  const work = async (signal: AbortSignal) => {
    signals.push(signal)
    throw { status: 429 }
  }
  const old = task.run(work)
  const duplicate = task.run(work)
  expect(signals).toHaveLength(1)
  task.cancel()
  expect(signals[0].aborted).toBe(true)
  const next = Promise.withResolvers<number>()
  const pending = task.run(signal => { signals.push(signal); return next.promise })
  await Promise.all([old, duplicate])
  expect(state).toEqual({ ...initial(), busy: true })
  task.destroy()
  expect(signals[1].aborted).toBe(true)
  next.resolve(1)
  expect(await pending).toBeUndefined()
  await task.run(work)
  expect(signals).toHaveLength(2)
})

test('失败映射与回调、冷却禁用和重置', async () => {
  const state = initial()
  const events: number[] = []
  const task = new TaskRunner(state, {
    onConflict: () => events.push(409), onUnauthorized: () => events.push(401), errorMessage: () => '重试',
  })
  for (const status of [401, 409]) {
    await task.run(async () => { throw { status } })
    expect(state.error).toBe('重试')
  }
  expect(events).toEqual([401, 409])
  await task.run(async () => { throw { status: 429, retryAfterMs: 5000 } })
  expect(task.disabled).toBe(true)
  expect(state.error).toBe('')
  expect(await task.run(async () => 1)).toBeUndefined()
  task.reset()
  expect(state).toEqual(initial())
  expect(await task.run(async () => 1)).toBe(1)
})
