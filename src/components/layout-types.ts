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
