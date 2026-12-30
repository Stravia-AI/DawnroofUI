import type { Snippet } from 'svelte'

export interface BottomNavItem {
  id: string
  label: string
  href?: string
  icon?: Snippet
  badge?: string | number
  dot?: boolean
}

export interface RouteTabItem {
  id: string
  label: string
  href: string
  badge?: string | number
}

export interface MetricItem {
  id?: string
  label: string
  value: string | number | null | undefined
  detail?: string
  href?: string
  tone?: 'default' | 'success' | 'warning' | 'error'
  toneLabel?: string
}
