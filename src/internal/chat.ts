export function elapsedLabel(ms: number) {
  return `${(Math.max(0, ms) / 1000).toFixed(1)} 秒`
}

export interface ChatAttachment {
  id: string
  kind: 'file' | 'image' | 'context'
  name: string
  status: 'uploading' | 'ready' | 'failed'
}

export interface ChatSuggestion {
  id: string
  label: string
  trigger: '@' | '/'
  disabled?: boolean
  insertText?: string
}

export function suggestionAt(text: string, caret: number) {
  const match = /(?:^|\s)([@/])([^\s@/]*)$/u.exec(text.slice(0, caret))
  if (!match) return null
  const [, trigger, query] = match
  return { trigger: trigger as ChatSuggestion['trigger'], query, start: caret - query.length - 1, end: caret }
}
