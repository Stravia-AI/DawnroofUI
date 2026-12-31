import { isSafeHttpUrl } from '../utils/safe-markdown.js'
import { isQrDataUrl } from './qr-data-url.js'

function isImageSrc(value: unknown, allowRemote: boolean): value is string {
  if (typeof value !== 'string' || !value || value !== value.trim()) return false
  if (/[\u0000-\u001f\u007f\\]/.test(value) || value.startsWith('//')) return false
  if (!/^[a-z][a-z\d+.-]*:/i.test(value)) return true
  return isQrDataUrl(value) || (allowRemote && isSafeHttpUrl(value) !== null)
}

export function isLocalImageSrc(value: unknown): value is string {
  return isImageSrc(value, false)
}

export function isSafeBrandSrc(value: unknown): value is string {
  return isImageSrc(value, true)
}
