// 以 browser 条件在独立进程编译，避免和其余用例的 Svelte SSR 插件共用模块缓存。
import { plugin } from 'bun'
import { compile, compileModule } from 'svelte/compiler'
import { JSDOM } from 'jsdom'
import assert from 'node:assert/strict'

const { window } = new JSDOM('<!doctype html><body></body>', { pretendToBeVisual: true })
const { document } = window
for (const key of ['window', 'document', 'customElements', 'navigator', 'SVGElement', 'EventTarget', 'KeyboardEvent', 'MouseEvent', 'Comment', 'Document', 'DocumentFragment', 'Element', 'HTMLElement', 'HTMLButtonElement', 'HTMLInputElement', 'HTMLTextAreaElement', 'Node', 'Text', 'Event', 'CustomEvent', 'MutationObserver', 'requestAnimationFrame', 'cancelAnimationFrame', 'getComputedStyle'] as const) {
  Object.defineProperty(globalThis, key, { configurable: true, value: window[key] })
}
plugin({
  name: 'chat-client',
  setup(build) {
    build.onLoad({ filter: /\.svelte(\.js)?$/ }, async ({ path }) => {
      const text = await Bun.file(path).text()
      const options = { filename: path, generate: 'client' } as const
      const result = path.endsWith('.svelte') ? compile(text, options) : compileModule(text, options)
      return { contents: result.js.code, loader: 'ts' }
    })
  },
})
// jsdom 不参与布局；几何与 ResizeObserver 触发时序在 Chromium 中另验。
class LayoutObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Object.assign(window, { ResizeObserver: LayoutObserver })
Object.assign(globalThis, { ResizeObserver: LayoutObserver })
window.Element.prototype.scrollIntoView = () => {}
const { mount, unmount, tick, createRawSnippet } = await import('svelte')
const { default: Dock } = await import('../src/components/chat-stream-dock.svelte')
const { default: Composer } = await import('../src/components/chat-composer.svelte')
const { default: CopyButton } = await import('../src/rich-markdown/copy-button.svelte')
const target = document.body
for (const state of ['idle', 'streaming'] as const) {
  let calls = 0
  const composer = mount(Composer, { target, props: { state, value: '草稿', onsubmit: () => calls++, onstop: () => calls++ } })
  const input = target.querySelector('textarea')!
  const key = state === 'idle' ? 'Enter' : 'Escape'
  input.dispatchEvent(new window.CompositionEvent('compositionstart', { bubbles: true }))
  input.dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true }))
  input.dispatchEvent(new window.CompositionEvent('compositionend', { bubbles: true }))
  input.dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true, keyCode: 229 }))
  input.dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true, isComposing: true }))
  assert.equal(calls, 0)
  input.dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true }))
  assert.equal(calls, 1)
  await unmount(composer)
}

for (const sendDisabled of [true, false]) {
  let ref: HTMLTextAreaElement | null = null
  let calls = 0
  const composer = mount(Composer, { target, props: {
    get ref() { return ref }, set ref(node) { ref = node }, inputClass: 'editor', value: '草稿', sendDisabled,
    onsubmit: () => calls++,
    sendAction: createRawSnippet<[{ disabled: boolean; send: () => void }]>(action => ({
      render: () => '<button>提交</button>',
      setup(node) {
        assert.equal(action().disabled, sendDisabled)
        node.addEventListener('click', action().send)
      },
    })),
  } })
  await tick()
  const editor = target.querySelector<HTMLTextAreaElement>('textarea.editor')!
  assert.equal(ref, editor)
  assert.equal(editor.disabled, false)
  editor.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
  target.querySelector('button')!.click()
  assert.equal(calls, sendDisabled ? 0 : 2)
  await unmount(composer)
  assert.equal(ref, null)
}

const suggestions = mount(Composer, { target, props: {
  items: [{ id: 'disabled', trigger: '@', label: '不可用', disabled: true }, { id: 'ok', trigger: '@', label: '可用' }],
  onsubmit: () => assert.fail('不应提交'),
} })
await tick()
const textarea = target.querySelector('textarea')!
textarea.focus()
textarea.value = '@'
textarea.dispatchEvent(new window.Event('input', { bubbles: true }))
await tick()
const imeEscape = new window.KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true, cancelable: true })
textarea.dispatchEvent(imeEscape)
await tick()
assert.equal(imeEscape.defaultPrevented, false)
const disabled = target.querySelector<HTMLElement>('[role=option][aria-disabled=true]')!
assert.ok(disabled)
const down = new window.MouseEvent('mousedown', { bubbles: true, cancelable: true })
disabled.dispatchEvent(down)
assert.equal(down.defaultPrevented, true)
disabled.click()
await tick()
assert.equal(textarea.value, '@')
// 模拟滚动条或辅助设备仍将焦点移到浮层。
const panel = target.querySelector<HTMLElement>('[data-slot=popover-content]')!
panel.tabIndex = -1
panel.focus()
assert.equal(document.activeElement, panel)
panel.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
await tick()
assert.equal(target.querySelector('[role=listbox]'), null)
assert.equal(document.activeElement, textarea)
const outerEscape = new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
textarea.dispatchEvent(outerEscape)
assert.equal(outerEscape.defaultPrevented, false)
await unmount(suggestions)

const dock = mount(Dock, { target, props: { transcript: createRawSnippet(() => ({ render: () => '<p>消息</p>' })) } })
await tick()
const viewport = target.querySelector<HTMLElement>('[data-slot=chat-stream-dock] > div')!
let height = 500
Object.defineProperties(viewport, { clientHeight: { value: 100 }, scrollHeight: { get: () => height } })
async function scroll(top: number) {
  viewport.scrollTop = top
  viewport.dispatchEvent(new window.Event('scroll'))
  await tick()
}
await scroll(400)
height = 300
await scroll(198)
assert.equal(target.querySelector('button'), null, '内容变矮后仍在底部容差内')
await scroll(150)
assert.ok(target.textContent?.includes('回到最新'))
await scroll(200)
assert.equal(target.querySelector('button'), null)
await unmount(dock)

let copied = ''
Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: async (text: string) => { copied = text } } })
const button = mount(CopyButton, { target, props: { text: '示例' } })
const schedule = globalThis.setTimeout
const cancel = globalThis.clearTimeout
let pending: ReturnType<typeof setTimeout> | undefined
globalThis.setTimeout = ((fn: () => void, delay: number) => {
  const timer = schedule(fn, delay)
  if (delay === 1200) pending = timer
  return timer
}) as typeof setTimeout
globalThis.clearTimeout = (timer) => {
  if (timer === pending) pending = undefined
  Reflect.apply(cancel, globalThis, [timer])
}
target.querySelector('button')!.click()
await Bun.sleep(0)
await tick()
assert.equal(copied, '示例')
assert.equal(target.textContent?.trim(), '已复制')
assert.ok(pending)
await unmount(button)
assert.equal(pending, undefined)
window.close()
