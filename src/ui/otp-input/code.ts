export function cleanCode(text: string, length: number, mode: 'numeric' | 'text' = 'numeric') {
  return Array.from(text.replace(mode === 'numeric' ? /\D/g : /[\s-]/g, '')).slice(0, length).join('')
}

export function cellIndex(index: number, length: number) {
  return Math.max(0, Math.min(index, length - 1))
}
