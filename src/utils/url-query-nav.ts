import { sameRelativeUrl, withQueryParams } from './url-query-state.js'

export interface SyncQueryParamsOptions {
  defaults?: Readonly<Record<string, string>>
  replace?: boolean
}

/** 路由与滚动、焦点策略由宿主负责；传递完整 URL，保留路径前缀和片段。 */
export async function syncQueryParams(
  current: URL,
  updates: Record<string, string | null | undefined>,
  navigate: (next: URL, options: { replace: boolean }) => void | Promise<void>,
  options: SyncQueryParamsOptions = {},
): Promise<void> {
  const next = withQueryParams(current, updates, options.defaults)
  if (!sameRelativeUrl(current, next)) await navigate(next, { replace: options.replace ?? true })
}
