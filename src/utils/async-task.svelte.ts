import { onDestroy } from 'svelte'
import { TaskRunner, type TaskOptions, type TaskState } from '../internal/task-runner.js'

export type { TaskOptions }

/** 在组件初始化时创建；销毁后忽略未完成的请求。 */
export class AsyncTask extends TaskRunner {
  private readonly view: TaskState

  constructor(options?: TaskOptions) {
    const view = $state({ busy: false, cooldownSeconds: 0, error: '', status: 0 })
    super(view, options)
    this.view = view
    onDestroy(() => this.destroy())
  }

  get busy() { return this.view.busy }
  get cooldownSeconds() { return this.view.cooldownSeconds }
  get error() { return this.view.error }
  get status() { return this.view.status }
}
