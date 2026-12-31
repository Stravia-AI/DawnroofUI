import { isLocalTime, localTimestamp } from '../utils/local-date-time.js'

/** 打开时保留已有秒；整刻钟的「现在」和快捷刻片则从该刻起点算。 */
export function clockParts(time: string, seconds: boolean, minuteStep: number, shortcut = false) {
  const [hour, minute, second = '00'] = time.split(':')
  const aligned = Math.floor(Number(minute) / minuteStep) * minuteStep
  const parts = [hour, String(aligned).padStart(2, '0')]
  if (seconds) parts.push(shortcut && minuteStep > 1 ? '00' : second)
  return parts
}

export function timePresets(seconds: boolean, minuteStep: number) {
  return ['09:00', '12:00', '18:00', '23:59:59'].map(time => clockParts(time, seconds, minuteStep, true))
}

export function pickerSelection(
  type: 'date' | 'time' | 'datetime',
  date: string | undefined,
  clock: string[],
  minuteStep: number,
  seconds: boolean,
) {
  if (type === 'date') return date
  if (clock.length !== (seconds ? 3 : 2) || !clock.every(part => /^\d{1,2}$/.test(part))) return undefined
  if (Number(clock[1]) % minuteStep !== 0) return undefined
  const time = clock.map(part => part.padStart(2, '0')).join(':')
  if (type === 'time') return isLocalTime(time, seconds) ? time : undefined
  const candidate = `${date}T${time}`
  return Number.isFinite(localTimestamp(candidate, seconds)) ? candidate : undefined
}

export type Endpoint = 'start' | 'end'
export interface RulerRange {
  active: Endpoint
  start: { hour: string; label: string }
  end: { hour: string; label: string }
  select: (side: Endpoint, hour: string) => void
}

// 200 单位宽的日照尺，两端各留一个刻度的空白，拖出边界时停在首尾刻度。
export function rulerHour(fraction: number) {
  return Math.max(0, Math.min(23, Math.round(fraction * 25 - 1)))
}
