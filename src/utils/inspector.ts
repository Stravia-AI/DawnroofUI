export function clampWidth(width: number, min: number, max: number) {
  return Math.max(min, Math.min(max, Math.round(width)))
}

export function keyboardWidth(key: string, shift: boolean, width: number, min: number, max: number) {
  const step = shift ? 40 : 8
  switch (key) {
    case 'Home': return min
    case 'End': return max
    case 'ArrowLeft': return clampWidth(width + step, min, max)
    case 'ArrowRight': return clampWidth(width - step, min, max)
  }
}
