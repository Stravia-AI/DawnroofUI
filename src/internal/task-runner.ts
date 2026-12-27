export interface TaskOptions {
  onConflict?: (error: unknown, signal: AbortSignal) => unknown
  onUnauthorized?: (error: unknown, signal: AbortSignal) => unknown
  errorMessage?: (error: unknown) => string
}

export interface TaskState {
  busy: boolean
  cooldownSeconds: number
  error: string
  status: number
}

export function secondsUntil(deadline: number, now = Date.now()) {
  return Math.max(0, Math.ceil((deadline - now) / 1000))
}

export function taskFailure(error: unknown, now = Date.now()) {
  const failure = error as { status?: unknown; retryAt?: unknown; retryAfterMs?: unknown } | null
  const status = typeof failure?.status === 'number' ? failure.status : 0
  if (status !== 429) return { status, deadline: 0 }
  const { retryAt, retryAfterMs } = failure ?? {}
  const absolute = typeof retryAt === 'string' ? Date.parse(retryAt) : retryAt
  const delay = typeof retryAfterMs === 'number' && Number.isFinite(retryAfterMs) && retryAfterMs > 0
    ? retryAfterMs : undefined
  if (typeof absolute === 'number' && Number.isFinite(absolute) && absolute > 0) {
    if (absolute > now || delay === undefined) return { status, deadline: absolute }
  }
  return { status, deadline: now + (delay ?? 60_000) }
}

export class TaskRunner {
  private controller?: AbortController
  private timer?: ReturnType<typeof setInterval>
  private disposed = false

  constructor(private state: TaskState, private options: TaskOptions = {}) {}

  get disabled() {
    return this.disposed || this.state.busy || this.state.cooldownSeconds > 0
  }

  cancel() {
    const active = this.controller
    this.controller = undefined
    this.state.busy = false
    active?.abort()
  }

  reset() {
    clearInterval(this.timer)
    this.state.cooldownSeconds = this.state.status = 0
    this.state.error = ''
    this.cancel()
  }

  destroy() {
    this.disposed = true
    this.reset()
  }

  private cooldown(deadline: number) {
    const tick = () => {
      this.state.cooldownSeconds = secondsUntil(deadline)
      if (!this.state.cooldownSeconds) clearInterval(this.timer)
    }
    tick()
    if (this.state.cooldownSeconds) this.timer = setInterval(tick, 1000)
  }

  async run<T>(work: (signal: AbortSignal) => Promise<T>): Promise<T | undefined> {
    if (this.disabled) return
    const controller = this.controller = new AbortController()
    const { signal } = controller
    this.state.busy = true
    this.state.status = 0
    this.state.error = ''
    try {
      const result = await work(signal)
      if (!signal.aborted) return result
    } catch (error) {
      if (signal.aborted) return
      const { status, deadline } = taskFailure(error)
      this.state.status = status
      if (status === 429) this.cooldown(deadline)
      if (!this.state.cooldownSeconds) {
        this.state.error = this.options.errorMessage?.(error) ?? 'Something went wrong. Please try again.'
        if (status === 409) await this.options.onConflict?.(error, signal)
        if (status === 401) await this.options.onUnauthorized?.(error, signal)
      }
    } finally {
      if (this.controller === controller) {
        this.controller = undefined
        this.state.busy = false
      }
    }
  }
}
