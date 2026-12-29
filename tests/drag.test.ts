import { expect, test } from 'bun:test'
import { beginPointerDrag, pointerDragInProgress } from '../src/utils/pointer-drag.js'
import { startDragAutoscroll } from '../src/utils/drag-autoscroll.js'

// 仅替换拖拽期间用到的 DOM 接口；同步触发监听以观察浏览器通常只上报给控制台的异常。
function environment() {
  const handlers = new Map<string, (event: unknown) => void>()
  const events = {
    addEventListener: (type: string, fn: (event: unknown) => void) => handlers.set(type, fn),
    removeEventListener: (type: string) => handlers.delete(type),
  }
  class Pointer {
    pointerId = 1
    isPrimary = true
    pointerType = 'mouse'
    button = 0
    buttons = 1
    clientX = 0
    clientY = 0
  }
  class Scroller {
    isConnected = true
    clientHeight = 100
    scrollHeight = 200
    top = 0
    scrollBy({ top }: { top: number }) { this.top += top }
    getBoundingClientRect() { return { top: 0, bottom: 100 } }
    closest() { return null }
  }
  const scroller = new Scroller()
  let frame: FrameRequestCallback
  let attached = false
  const body = { style: { userSelect: 'auto' }, append() { attached = true } }
  const source = {
    getBoundingClientRect: () => ({ left: 0, top: 0 }),
    cloneNode: () => ({
      querySelectorAll: () => [], style: {}, removeAttribute() {}, setAttribute() {}, toggleAttribute() {},
      remove() { attached = false },
    }),
  } as unknown as HTMLElement
  const globals = {
    window: { ...events, getSelection: () => null },
    document: { ...events, body, elementFromPoint: () => scroller },
    PointerEvent: Pointer, Element: Scroller, getComputedStyle: () => ({ overflowY: 'auto' }),
    requestAnimationFrame: (fn: FrameRequestCallback) => { frame = fn; return 1 }, cancelAnimationFrame() {},
  }
  const originals = Object.getOwnPropertyDescriptors(globalThis)
  Object.assign(globalThis, globals)
  return {
    handlers, scroller, frame: (time: number) => frame(time), source,
    pointer: (props = {}) => Object.assign(new Pointer(), props) as unknown as PointerEvent,
    checkCleanup() {
      expect(pointerDragInProgress()).toBe(false)
      expect(attached).toBe(false)
      expect(body.style.userSelect).toBe('auto')
      expect(handlers.size).toBe(0)
    },
    restore() {
      for (const key of Object.keys(globals)) {
        if (originals[key]) Object.defineProperty(globalThis, key, originals[key])
        else Reflect.deleteProperty(globalThis, key)
      }
    },
  }
}

test('拖拽异常、鼠标丢键与卸载都清理监听；旧句柄不能取消新拖拽，松手不吞后续键盘点击', async () => {
  const env = environment()
  const { pointer, handlers, source } = env
  let drops = 0
  let cancels = 0
  const options = { source, zoneSelector: '[data-drop]', onStart() {}, onCancel() { cancels++ }, onDrop() { drops++ } }
  const move = () => handlers.get('pointermove')!(pointer({ clientX: 20 }))
  try {
    beginPointerDrag(pointer(), { ...options, onStart() { throw Error('start') } })
    expect(move).toThrow('start')
    env.checkCleanup()
    const abort = beginPointerDrag(pointer(), options)!
    move()
    abort()
    env.checkCleanup()
    beginPointerDrag(pointer(), options)
    abort()
    move()
    handlers.get('pointermove')!(pointer({ buttons: 0 }))
    env.checkCleanup()
    expect(cancels).toBe(3)
    beginPointerDrag(pointer(), options)
    move()
    handlers.get('pointerup')!(pointer())
    expect(drops).toBe(1)
    expect(handlers.has('click')).toBe(true)
    await Bun.sleep(10)
    env.checkCleanup()
    beginPointerDrag(pointer(), options)
    move()
    env.scroller.closest = () => { throw Error('zone') }
    expect(() => handlers.get('pointerup')!(pointer())).toThrow('zone')
    expect(cancels).toBe(4)
    env.checkCleanup()
  } finally {
    env.restore()
  }
})

test('自动滚动按主指针坐标命中容器，不随捕获源回收失效，不滚动已脱离 DOM 的容器', () => {
  const env = environment()
  try {
    const stop = startDragAutoscroll()
    const move = env.handlers.get('pointermove')!
    move(env.pointer({ target: { isConnected: false }, clientY: 100 }))
    move(env.pointer({ isPrimary: false, clientY: 0 }))
    env.frame(10)
    env.frame(20)
    expect(env.scroller.top).toBe(9)
    env.scroller.isConnected = false
    env.frame(30)
    expect(env.scroller.top).toBe(9)
    stop()
    env.checkCleanup()
  } finally {
    env.restore()
  }
})
