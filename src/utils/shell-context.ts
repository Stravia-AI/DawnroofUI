import { getContext, setContext } from 'svelte'

export type ShellMode = 'standalone' | 'embedded'
export type ShellEmbedNav = 'none' | 'rail' | 'tabs'
export interface ShellContextValue {
  embedded: boolean
  host: ShellMode
  ownsMain: boolean
  ownsShortcuts: boolean
  scopeOverlays: boolean
  portalTarget?: HTMLElement | null
  scrollRoot?: HTMLElement | null
}

const key = Symbol('DawnroofShell')
const standalone: ShellContextValue = Object.freeze({
  embedded: false, host: 'standalone', ownsMain: true, ownsShortcuts: true, scopeOverlays: false,
})

export function getShellContext(): ShellContextValue {
  return getContext<ShellContextValue>(key) ?? standalone
}

export function setShellContext(value: ShellContextValue) {
  return setContext(key, value)
}

/** 用 getter 保留宿主与显式属性的响应性；切换模式时不继承旧宿主的权限和滚动区。 */
export function resolveShellContext(mode: () => boolean | undefined, target?: () => HTMLElement | null | undefined) {
  const parent = getShellContext()
  const embedded = () => mode() ?? parent.embedded
  const inherits = () => embedded() === parent.embedded
  return setShellContext({
    get embedded() { return embedded() },
    get host() { return embedded() ? 'embedded' : 'standalone' },
    get ownsMain() { return inherits() ? parent.ownsMain : !embedded() },
    get ownsShortcuts() { return inherits() ? parent.ownsShortcuts : !embedded() },
    get scopeOverlays() { return inherits() && parent.scopeOverlays },
    get portalTarget() {
      const value = target?.()
      return value === undefined && inherits() ? parent.portalTarget : value
    },
    get scrollRoot() { return inherits() ? parent.scrollRoot : undefined },
  })
}
