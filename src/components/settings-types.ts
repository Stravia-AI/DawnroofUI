import type { Snippet } from 'svelte'
import type { MetricItem } from './layout-types.js'

export interface SettingsWorkbenchSection {
  id: string
  label: string
  description?: string
  badge?: string | number
  keywords?: readonly string[]
}

export interface SettingsSearchResult {
  id: string
  sectionId: string
  sectionLabel?: string
  label: string
  description?: string
  keywords?: readonly string[]
}

export interface SettingsWorkbenchProps {
  sections: readonly SettingsWorkbenchSection[]
  active?: string
  query?: string
  results?: readonly SettingsSearchResult[]
  searchable?: boolean
  searchPlaceholder?: string
  clearLabel?: string
  navAriaLabel?: string
  emptyLabel?: string
  resultCountLabel?: (count: number) => string
  railWidth?: string
  contentMaxWidth?: string
  onselectresult?: (item: SettingsSearchResult) => void
  renderResult?: Snippet<[SettingsSearchResult]>
  children: Snippet
}

export interface SettingsSummaryItem extends Omit<MetricItem, 'detail'> {
  mono?: boolean
}

export interface SettingsLedgerProps {
  summary?: readonly SettingsSummaryItem[]
  summaryAriaLabel?: string
  summarySlot?: Snippet
  children: Snippet
}

export interface SettingsTileProps {
  title: string
  description?: string
  span?: 'full' | 'wide' | 'narrow' | 'half'
  dirty?: boolean
  dirtyLabel?: string
  saving?: boolean
  saveLabel?: string
  undoLabel?: string
  onsave?: () => void
  onundo?: () => void
  actions?: Snippet
  children: Snippet
}

export interface SwitchMatrixItem {
  id: string
  label: string
  checked: boolean
  description?: string
  disabled?: boolean
  name?: string
}

export interface SwitchMatrixProps {
  items: readonly SwitchMatrixItem[]
  columns?: 1 | 2
  ariaLabel?: string
  onchange?: (id: string, checked: boolean) => void
}
