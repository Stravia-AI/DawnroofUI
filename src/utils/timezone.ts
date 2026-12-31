import type { SearchComboboxOption } from './search-combobox.js'

export const DEFAULT_TIME_ZONE = 'UTC'

const fallbackZones = [
  'Africa/Cairo', 'Africa/Johannesburg', 'America/Chicago', 'America/Los_Angeles', 'America/New_York',
  'America/Sao_Paulo', 'Asia/Dubai', 'Asia/Hong_Kong', 'Asia/Kolkata', 'Asia/Shanghai', 'Asia/Singapore',
  'Asia/Taipei', 'Asia/Tokyo', 'Australia/Sydney', 'Europe/Berlin', 'Europe/London', 'Europe/Paris',
  'Pacific/Auckland', 'Pacific/Honolulu',
]

export function isValidTimeZone(value: string): boolean {
  if (!value.trim()) return false
  try {
    new Intl.DateTimeFormat(undefined, { timeZone: value })
    return true
  } catch {
    return false
  }
}

export function detectBrowserTimeZone(fallback = DEFAULT_TIME_ZONE): string {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (zone && isValidTimeZone(zone)) return zone
  } catch {
    // 部分 WebView 未提供完整的 Intl。
  }
  return isValidTimeZone(fallback) ? fallback : DEFAULT_TIME_ZONE
}

export function getSupportedTimeZones(extra: readonly string[] = []): string[] {
  let supported: string[] | undefined
  try {
    supported = Intl.supportedValuesOf?.('timeZone')
  } catch {
    // 旧引擎可能不支持 timeZone 枚举。
  }
  return [...new Set([DEFAULT_TIME_ZONE, ...(supported?.length ? supported : fallbackZones), ...extra.filter(z => z.trim())])]
}

function zoneName(timeZone: string, timeZoneName: 'shortOffset' | 'long', locale: string | undefined, date: Date) {
  try {
    return new Intl.DateTimeFormat(locale, { timeZone, timeZoneName })
      .formatToParts(date).find(part => part.type === 'timeZoneName')?.value ?? ''
  } catch {
    return ''
  }
}

export function formatUtcOffset(timeZone: string, date = new Date()): string {
  const name = zoneName(timeZone, 'shortOffset', 'en-US', date)
  const match = /^(?:GMT|UTC)(?:([+-])(\d{1,2})(?::(\d{2}))?)?$/.exec(name)
  if (!match) return ''
  const [, sign = '+', hours = '0', minutes = '00'] = match
  return `UTC${sign}${hours.padStart(2, '0')}:${minutes}`
}

export function formatTimeZoneLongName(timeZone: string, locale?: string, date = new Date()): string {
  return zoneName(timeZone, 'long', locale, date)
}

export interface TimeZoneGroupLabels {
  currentGroup?: string
  utcGroup?: string
  groups?: Record<string, string>
}

export interface TimezoneSelectLabels extends TimeZoneGroupLabels {
  placeholder: string
  search: string
  empty: string
  clear: string
  currentBadge: string
}

export interface TimeZoneOptionsParams {
  timeZones?: readonly string[]
  currentValue?: string
  browserTimeZone?: string
  locale?: string
  labels?: TimeZoneGroupLabels
  includeCurrentBadge?: string
  date?: Date
}

function makeOption(value: string, locale: string | undefined, date: Date): SearchComboboxOption {
  const offset = formatUtcOffset(value, date)
  const short = offset.replace(/([+-])0/, '$1').replace(/:00$/, '')
  // 整点才添加 UTC+8 这样的简写，避免它命中 UTC+08:45。
  const keywords = [value, value.replace(/[_/]/g, ' '), offset, offset.replace(':', ''),
    offset.endsWith(':00') ? short : '', short.slice(3), formatTimeZoneLongName(value, locale, date)]
  return { value, label: value, technical: true, detail: offset, keywords: keywords.filter(Boolean) }
}

// 仅缓存最近一组标准数据；浏览器标记、翻译和表单值均在返回时单独合成。
let cache: { locale?: string; hour: number; options: Map<string, SearchComboboxOption> } | undefined
function standardOptions(locale: string | undefined, date: Date) {
  const hour = Math.floor(date.getTime() / 3_600_000)
  if (!cache || cache.locale !== locale || cache.hour !== hour) {
    const options = new Map(getSupportedTimeZones().map(zone => [zone, makeOption(zone, locale, date)]))
    cache = { locale, hour, options }
  }
  return cache.options
}

export function buildTimeZoneOptions({
  timeZones, currentValue, browserTimeZone, locale, labels = {}, includeCurrentBadge, date = new Date(),
}: TimeZoneOptionsParams = {}): SearchComboboxOption[] {
  const standard = timeZones ? undefined : standardOptions(locale, date)
  const zones = new Set(timeZones ?? standard?.keys())
  const ordered = new Set<string>()
  const browser = browserTimeZone && isValidTimeZone(browserTimeZone) ? browserTimeZone : undefined
  if (browser) ordered.add(browser)
  ordered.add(DEFAULT_TIME_ZONE)
  if (currentValue?.trim() && !zones.has(currentValue)) ordered.add(currentValue)
  for (const zone of zones) if (zone.trim()) ordered.add(zone)

  return Array.from(ordered, zone => {
    const base = standard?.get(zone) ?? makeOption(zone, locale, date)
    const detected = zone === browser
    const prefix = zone.split('/')[0]
    const translated = labels.groups?.[prefix]
    const group = detected ? labels.currentGroup ?? 'Browser'
      : zone === DEFAULT_TIME_ZONE ? labels.utcGroup ?? 'UTC'
      : typeof translated === 'string' ? translated : prefix
    const detail = detected && includeCurrentBadge ? [base.detail, includeCurrentBadge].filter(Boolean).join(' · ') : base.detail
    return { ...base, keywords: base.keywords?.slice(), group, detail }
  })
}
