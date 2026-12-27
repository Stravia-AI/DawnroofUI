import { expect, test } from 'bun:test'
import { DraftGuardController } from '../src/utils/draft-guard.js'
import { inlineSaveKeyAction, reconcileInlineDraft } from '../src/utils/inline-save.js'

test('关闭：保存中拒绝，干净时直接执行，脏草稿只能确认一次', async () => {
  let dirty = false
  let busy = true
  let closed = 0
  const close = () => closed++
  const changes: boolean[] = []
  const guard = new DraftGuardController({ dirty: () => dirty, busy: () => busy }, (v) => changes.push(v))
  expect(guard.request(close)).toBe('blocked')
  busy = false
  expect(guard.request(close)).toBe('run')
  dirty = true
  expect(guard.request(close)).toBe('confirm')
  expect(guard.request(close)).toBe('blocked')
  guard.keepEditing()
  await guard.confirmDiscard()
  expect(closed).toBe(1)
  guard.request(close)
  busy = true
  await guard.confirmDiscard()
  expect(guard.confirming).toBe(true)
  busy = false
  await guard.confirmDiscard()
  await guard.confirmDiscard()
  expect(changes).toEqual([true, false, true, false])
  expect(closed).toBe(2)
})

test('路由：卸载仅拦截，站内导航确认后允许重放一次', async () => {
  const guard = new DraftGuardController({ dirty: () => true, busy: () => false })
  let canceled = 0
  const nav = { willUnload: false, cancel: () => canceled++ }
  const replay = () => guard.guardNavigation(nav)
  guard.guardNavigation({ ...nav, willUnload: true }, replay)
  expect(guard.confirming).toBe(false)
  guard.guardNavigation(nav, replay)
  expect(guard.confirming).toBe(true)
  await guard.confirmDiscard()
  expect(canceled).toBe(2)
  guard.guardNavigation(nav)
  expect(canceled).toBe(3)
})

test('重放导航同步抛错后，下一次导航仍需确认', async () => {
  const guard = new DraftGuardController({ dirty: () => true, busy: () => false })
  let canceled = 0
  const nav = { willUnload: false, cancel: () => canceled++ }
  guard.guardNavigation(nav, () => { throw new Error('navigation failed') })
  await expect(guard.confirmDiscard()).rejects.toThrow('navigation failed')
  guard.guardNavigation(nav, () => {})
  expect(canceled).toBe(2)
  expect(guard.confirming).toBe(true)
})

test('行内保存：组合键不提交，Enter 保存，Escape 还原', () => {
  const state = { dirty: true, saving: false }
  const enter = { key: 'Enter', stopPropagation() {}, preventDefault() {} } as KeyboardEvent
  for (const ime of [{ isComposing: true }, { keyCode: 229 }]) {
    expect(inlineSaveKeyAction({ ...enter, ...ime }, state)).toBeNull()
  }
  expect(inlineSaveKeyAction(enter, state)).toBe('save')
  expect(inlineSaveKeyAction({ ...enter, key: 'Escape' }, state)).toBe('revert')
  expect(inlineSaveKeyAction(enter, { ...state, saving: true })).toBeNull()
  expect(inlineSaveKeyAction(enter, { ...state, dirty: false })).toBeNull()
  expect(inlineSaveKeyAction({ ...enter, key: 'Tab' }, state)).toBeNull()
})

test('外部刷新只同步未编辑的行', () => {
  const refresh = { previousSaved: 'old', nextSaved: 'new' }
  expect(reconcileInlineDraft({ ...refresh, draft: 'old' })).toBe('new')
  expect(reconcileInlineDraft({ ...refresh, draft: '' })).toBe('')
})
