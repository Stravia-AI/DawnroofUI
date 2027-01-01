import { isSafeHttpUrl } from '../utils/safe-markdown.js'

export interface Citation {
  id: number
  url: string
  title: string
  excerpt?: string
}

export function citationLink(source: Citation) {
  const href = isSafeHttpUrl(source.url)
  return href ? { href, domain: new URL(href).hostname } : null
}
