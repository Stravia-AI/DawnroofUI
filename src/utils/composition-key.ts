/** 输入法可能先触发 compositionend，再发出 keyCode 为 229 的确认键。 */
export function consumeCompositionKey(event: KeyboardEvent, composing = false): boolean {
  if (!composing && !event.isComposing && event.keyCode !== 229) return false
  event.stopPropagation()
  if (event.key === 'Enter') event.preventDefault()
  return true
}
