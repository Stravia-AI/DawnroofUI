import { expect, test } from 'bun:test'
import { render } from 'svelte/server'
import './svelte-ssr.js'
import { filterAndGroupOptions } from '../src/utils/search-combobox.js'
import {
  buildTimeZoneOptions, detectBrowserTimeZone, formatTimeZoneLongName, formatUtcOffset,
  getSupportedTimeZones, isValidTimeZone,
} from '../src/utils/timezone.js'

const date = new Date('2026-01-01T00:00:00Z')
const shanghai = 'Asia/Shanghai'

test('检测当前时区，拒绝空白及无效标识符，读取异常时验证回退值', () => {
  expect(isValidTimeZone('  ')).toBe(false)
  expect(isValidTimeZone('GMT+8')).toBe(false)
  expect(isValidTimeZone('asia')).toBe(false)
  expect(isValidTimeZone(shanghai)).toBe(true)
  expect(detectBrowserTimeZone()).toBe(Intl.DateTimeFormat().resolvedOptions().timeZone)
  const prototype = Intl.DateTimeFormat.prototype
  const original = prototype.resolvedOptions
  try {
    prototype.resolvedOptions = () => ({ ...original.call(Intl.DateTimeFormat()), timeZone: 'bad' })
    expect(detectBrowserTimeZone(shanghai)).toBe(shanghai)
    prototype.resolvedOptions = () => { throw Error('unsupported') }
    expect(detectBrowserTimeZone('bad')).toBe('UTC')
  } finally {
    prototype.resolvedOptions = original
  }
})

test('标准列表和旧版回退均保留 UTC 与非空存量值，稳定去重', () => {
  const original = Intl.supportedValuesOf
  try {
    for (const fn of [original, undefined, () => { throw Error('unsupported') }]) {
      Object.assign(Intl, { supportedValuesOf: fn })
      const zones = getSupportedTimeZones(['', ' ', 'UTC', 'Asia/Calcutta', 'Etc/GMT+8', ' old ', ' old '])
      expect(zones[0]).toBe('UTC')
      expect(zones).toContain(shanghai)
      expect(zones).toContain('Asia/Calcutta')
      expect(zones).toContain('Etc/GMT+8')
      expect(zones.at(-1)).toBe(' old ')
      expect(zones.every(zone => zone.trim())).toBe(true)
      expect(new Set(zones).size).toBe(zones.length)
    }
  } finally {
    Intl.supportedValuesOf = original
  }
})

test('偏移补零，支持负值、半小时与 45 分钟，无效时区返回空字符串', () => {
  for (const [zone, expected] of Object.entries({
    UTC: 'UTC+00:00', [shanghai]: 'UTC+08:00', 'America/New_York': 'UTC-05:00',
    'Etc/GMT+8': 'UTC-08:00', 'Etc/GMT-8': 'UTC+08:00',
    'America/St_Johns': 'UTC-03:30', 'Asia/Kathmandu': 'UTC+05:45', bad: '',
  })) expect(formatUtcOffset(zone, date)).toBe(expected)
  expect(formatTimeZoneLongName('bad')).toBe('')
})

test('浏览器、UTC、别名优先，按名称、城市、偏移与本地化名称匹配', () => {
  const options = buildTimeZoneOptions({
    date, timeZones: ['Europe/Paris', shanghai, 'UTC'], browserTimeZone: shanghai, currentValue: 'Asia/Calcutta',
    locale: 'zh-CN', labels: { currentGroup: '当前时区', groups: { Asia: '亚洲' } }, includeCurrentBadge: '当前',
  })
  expect(options.map(o => o.value)).toEqual([shanghai, 'UTC', 'Asia/Calcutta', 'Europe/Paris'])
  expect(options[0]).toMatchObject({ group: '当前时区', label: shanghai, technical: true, detail: 'UTC+08:00 · 当前' })
  expect(options[2].group).toBe('亚洲')
  for (const query of ['asia', 'shanghai', 'UTC+8', '+08:00', 'UTC+0800', '中国标准时间']) {
    expect(filterAndGroupOptions(options, query)[0]?.items[0].value).toBe(shanghai)
  }
})

test('UTC+8 简写不误匹配 UTC+08:45', () => {
  const options = buildTimeZoneOptions({ date, timeZones: [shanghai, 'Australia/Eucla'] })
  expect(filterAndGroupOptions(options, 'UTC+8').flatMap(g => g.items.map(o => o.value))).toEqual([shanghai])
})

test('按真实偏移匹配 GMT、UTC 和去前导零的非整点别名', () => {
  const options = buildTimeZoneOptions({ date, timeZones: [shanghai, 'Etc/GMT+8', 'Etc/GMT-8',
    'Asia/Kolkata', 'Asia/Kathmandu', 'America/St_Johns'] })
  const matches = (query: string) => filterAndGroupOptions(options, query).flatMap(g => g.items.map(o => o.value))
  for (const query of ['GMT+8', 'GMT+08:00']) {
    expect(matches(query)).toContain(shanghai)
    expect(matches(query)).toContain('Etc/GMT-8')
  }
  for (const query of ['UTC+5:30', 'GMT+5:30', '+5:30']) expect(matches(query)).toEqual(['Asia/Kolkata'])
  expect(matches('UTC+5:45')).toEqual(['Asia/Kathmandu'])
  expect(matches('UTC-3:30')).toEqual(['America/St_Johns'])
})

test('标准选项缓存不会跨过 Adelaide 在 UTC :30 的夏令时切换', () => {
  const offset = (iso: string) => buildTimeZoneOptions({ date: new Date(iso) })
    .find(option => option.value === 'Australia/Adelaide')?.detail
  expect(offset('2026-10-03T16:15:00Z')).toBe('UTC+09:30')
  expect(offset('2026-10-03T16:45:00Z')).toBe('UTC+10:30')
})

test('缓存隔离存量值、标记、地区与夏令时切换', () => {
  const first = buildTimeZoneOptions({ date, currentValue: 'bad', browserTimeZone: shanghai, includeCurrentBadge: '当前' })
  expect(first[2]).toMatchObject({ value: 'bad', detail: '' })
  first[0].label = 'changed'
  const second = buildTimeZoneOptions({ date })
  expect(second.some(o => o.value === 'bad')).toBe(false)
  expect(second.find(o => o.value === shanghai)).toMatchObject({ group: 'Asia', label: shanghai, detail: 'UTC+08:00' })
  const chinese = buildTimeZoneOptions({ date, locale: 'zh-CN' })
  expect(chinese.find(o => o.value === shanghai)?.keywords).toContain('中国标准时间')
  const summer = buildTimeZoneOptions({ date: new Date('2026-07-01'), locale: 'zh-CN' })
  expect(summer.find(o => o.value === 'America/New_York')?.detail).toBe('UTC-04:00')
})

test('SSR 不用服务器时区填空，透传文案、无障碍属性并保留别名', async () => {
  const { default: TimezoneSelect } = await import('../src/components/timezone-select.svelte')
  expect(render(TimezoneSelect).body).toContain('Select timezone')
  expect(render(TimezoneSelect, { props: { labels: { placeholder: undefined } } }).body).toContain('Select timezone')
  const props = { locale: 'zh-CN', labels: { placeholder: '选择时区' }, 'aria-invalid': 'true' as const }
  const empty = render(TimezoneSelect, { props }).body
  expect(empty).toContain('选择时区')
  expect(empty).toContain('aria-invalid="true"')
  expect(render(TimezoneSelect, { props: { ...props, value: 'Asia/Calcutta' } }).body).toContain('Asia/Calcutta')
})
