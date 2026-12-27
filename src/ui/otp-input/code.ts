export function cleanCode(text: string, length: number, mode: 'numeric' | 'text' = 'numeric') {
  return Array.from(text.replace(mode === 'numeric' ? /\D/g : /[\s-]/g, '')).slice(0, length).join('')
}

export function backspaceIndex(cells: readonly string[], index: number) {
  return cells[index] ? index : cellIndex(index - 1, cells.length)
}

export function cellIndex(index: number, length: number) {
  return Math.max(0, Math.min(index, length - 1))
}
