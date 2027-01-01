import { expect, test } from 'bun:test'
import './svelte-ssr.js'
import { render } from 'svelte/server'
import { adjacentStep, stepStatus } from '../src/internal/wizard.js'
import { openEditorDialog } from '../src/internal/editor-dialog.js'
import { editorBase } from '../src/internal/editor-base.js'
import { EditorState } from '@codemirror/state'
import { EditorView } from '@codemirror/view'

test('编辑器空值、纯编辑、长文预览和只读回退均不注入 HTML', async () => {
  const { default: Editor } = await import('../src/components/markdown-split-editor.svelte')
  expect(render(Editor).body).toContain('0 字')
  const value = '<img src=x>' + '字'.repeat(10000) + '😀'
  const preview = render(Editor, { props: { value, mode: 'preview', readOnly: true } }).body
  expect(preview).toContain('只读 · 10012 字')
  expect(preview).toContain('&lt;img')
  expect(preview).not.toContain('<img')
  expect(render(Editor, { props: { value, mode: 'edit' } }).body).not.toContain('<pre')
  for (const readOnly of [true, false]) {
    const state = EditorState.create({ extensions: editorBase(readOnly) })
    expect(state.readOnly).toBe(readOnly)
    expect(state.facet(EditorView.editable)).toBe(!readOnly)
  }
})

test('自定义尺寸优先于填满，放大时解除高度上下限，禁用则隐藏按钮', async () => {
  const { default: Editor } = await import('../src/components/markdown-split-editor.svelte')
  const { default: Diff } = await import('../src/components/text-diff-viewer.svelte')
  const props = {
    fill: true,
    height: '70dvh',
    minHeight: '12rem',
    maxHeight: '50rem',
    labels: { expand: '专注', exitExpand: '还原' },
  }
  const custom = render(Editor, { props }).body
  expect(custom).toMatch(/height:\s*70dvh/)
  expect(custom).toMatch(/min-height:\s*12rem/)
  expect(custom).toMatch(/max-height:\s*50rem/)
  expect(custom).toContain('专注')
  const expanded = render(Editor, { props: { ...props, expanded: true } }).body
  expect(expanded).toContain('aria-modal="true"')
  expect(expanded).toMatch(/aria-pressed="true"[^>]*>\s*还原/)
  expect(expanded).not.toMatch(/70dvh|12rem|50rem/)
  const fill = render(Diff, { props: { original: '', modified: '', fill: true, expandable: false } }).body
  expect(fill).toMatch(/height:\s*100%/)
  expect(fill).not.toContain('放大')
})

test('专注层开启后 Escape 通知退出并阻止外层重复处理，清理后不再触发', () => {
  const events: string[] = []
  const dialog = Object.assign(new EventTarget(), {
    ownerDocument: { activeElement: null },
    showModal: () => events.push('open'),
    close: () => events.push('close'),
  })
  const close = openEditorDialog(dialog as unknown as HTMLDialogElement, () => events.push('exit'))
  const key = (key: string) => Object.assign(new Event('keydown', { cancelable: true }), { key })
  dialog.dispatchEvent(key('Enter'))
  const consumed = key('Escape')
  consumed.preventDefault()
  dialog.dispatchEvent(consumed)
  expect(events).toEqual(['open'])
  expect(dialog.dispatchEvent(key('Escape'))).toBe(false)
  close()
  dialog.dispatchEvent(key('Escape'))
  expect(events).toEqual(['open', 'exit', 'close'])
})

test('统一标题仅一列，单侧不出现多余箭头，并排仍分两列', async () => {
  const { default: Diff } = await import('../src/components/text-diff-viewer.svelte')
  const body = (mode: 'split' | 'unified', leftTitle?: string, rightTitle?: string) =>
    render(Diff, { props: { original: '', modified: '', mode, leftTitle, rightTitle } }).body
  const both = body('unified', '上次', '本次')
  expect(both.match(/<strong/g)).toHaveLength(1)
  expect(both).toContain('上次 → 本次')
  expect(body('unified', undefined, '本次')).not.toContain('→')
  expect(body('split', '上次', '本次').match(/<strong/g)).toHaveLength(2)
})

test('对比统计空文本、长行替换、追加和统一模式', async () => {
  const { default: Diff } = await import('../src/components/text-diff-viewer.svelte')
  const empty = render(Diff, { props: { original: '', modified: '' } }).body
  expect(empty).toContain('+0')
  expect(empty).toContain('−0')
  const props = {
    original: 'a\n旧',
    modified: `a\n${'x'.repeat(20000)}\n追加`,
    mode: 'unified' as const,
    collapse: true,
  }
  const body = render(Diff, { props }).body
  expect(body).toContain('+2')
  expect(body).toContain('−1')
  expect(body).toMatch(/aria-pressed="true"[^>]*>统一/)
  expect(render(Diff, { props: { ...props, showStats: false } }).body).not.toContain('+2')
})

test('向导按受控索引渲染面板和页脚，禁用项和越界索引不显示内容', async () => {
  const { default: Probe } = await import('./wizard-probe.svelte')
  const body = (currentStep: number) => render(Probe, { props: { currentStep } }).body
  expect(body(0)).toContain('0:选择')
  expect(body(0)).toMatch(/data-status="disabled"[^>]*disabled/)
  expect(body(2)).toContain('操作 2')
  expect(body(2)).toContain('data-status="error"')
  for (const index of [1, 9]) expect(body(index)).not.toContain('操作 ')
})

test('方向键跳过禁用步骤，不越界，不截获 Enter 的原生按钮行为', () => {
  const steps = [{ label: 'A' }, { label: 'B', status: 'disabled' }, { label: 'C' }] as const
  expect(adjacentStep(steps, 0, 'ArrowRight')).toBe(2)
  expect(adjacentStep(steps, 2, 'ArrowUp')).toBe(0)
  expect(adjacentStep(steps, 2, 'ArrowDown')).toBeUndefined()
  expect(adjacentStep(steps, 0, 'Enter')).toBeUndefined()
  expect(stepStatus(steps[0], 0, 2)).toBe('completed')
  expect(stepStatus(steps[1], 1, 1)).toBe('disabled')
})
