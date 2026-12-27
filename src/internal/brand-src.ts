import { isSafeHttpUrl } from '../utils/safe-markdown.js'
import { isQrDataUrl } from './qr-data-url.js'

export function isSafeBrandSrc(value: unknown): value is string {
  if (typeof value !== 'string' || !value || value !== value.trim()) return false
  if (/[\u0000-\u001f\u007f\\]/.test(value) || value.startsWith('//')) return false
  if (!/^[a-z][a-z\d+.-]*:/i.test(value)) return true
  return isQrDataUrl(value) || isSafeHttpUrl(value) !== null
}
