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
const { mount, unmount, tick } = await import('svelte')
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
