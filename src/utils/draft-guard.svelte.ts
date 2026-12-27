import { onDestroy, untrack } from 'svelte'
import { DraftGuardController, type DraftGuardState, type DraftGuardNavigation } from './draft-guard.js'

/** 在组件初始化时注入路由钩子，返回值可用于注销。重放导航须再次经过该钩子。 */
export type BeforeLeave = (handle: (navigation: DraftGuardNavigation, replay?: () => unknown) => void) => void | (() => void)

export class DraftGuard {
  confirming = $state(false)
  readonly #state: DraftGuardState
  readonly #controller: DraftGuardController

  constructor(state: DraftGuardState, beforeLeave?: BeforeLeave) {
    this.#state = state
    this.#controller = new DraftGuardController(state, (confirming) => {
      this.confirming = confirming
    })
    const cleanup = beforeLeave?.((navigation, replay) => this.#controller.guardNavigation(navigation, replay))
    if (cleanup) onDestroy(cleanup)
  }

  get busy() { return this.#state.busy() }
  get dirty() { return this.#state.dirty() }

  request = (action: () => unknown) => this.#controller.request(action)
  confirmDiscard = () => this.#controller.confirmDiscard()
  keepEditing = () => this.#controller.keepEditing()

  openChange = (apply: (open: boolean) => unknown) => (open: boolean) => {
    if (open) apply(true)
    else this.request(() => apply(false))
  }
}

/** 仅用于可 JSON 序列化的快照。打开或保存后调用 reset()。 */
export class DraftBaseline<T> {
  readonly #read: () => T
  #saved = $state.raw('')

  constructor(read: () => T) {
    this.#read = read
    this.reset()
  }

  get dirty(): boolean {
    return JSON.stringify(this.#read()) !== this.#saved
  }

  reset(): void {
    this.#saved = untrack(() => JSON.stringify(this.#read()))
  }
}
