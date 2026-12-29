import type { SettingsSearchResult } from '../components/settings-types.js'

export function searchSettings(items: readonly SettingsSearchResult[], query: string) {
  const term = query.trim().toLowerCase()
  if (!term) return []
  return items.filter(item => [item.label, item.description, item.sectionLabel, ...(item.keywords ?? [])]
    .some(field => field?.toLowerCase().includes(term)))
}
