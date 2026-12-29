export const metricStatus = { success: ['✓', '正常'], warning: ['△', '警告'], error: ['×', '异常'] } as const

const formatter = new Intl.NumberFormat(undefined, { maximumFractionDigits: 20 })

export function formatMetric(value: string | number | null | undefined) {
  if (typeof value === 'string') return value
  return value != null && Number.isFinite(value) ? formatter.format(value) : '—'
}

export function metricBucket(count: number) {
  return [2, 3, 4, 6, 8, 9].includes(count) ? count : 'auto'
}
