<script lang="ts">
import { consumeCompositionKey } from '../../utils/composition-key.js'
import { cellIndex, cleanCode } from './code.js'

interface Props {
  length?: number
  value?: string
  disabled?: boolean
  invalid?: boolean
  autofocus?: boolean
  name?: string
  ariaLabel?: string
  digitLabel?: (position: number, length: number) => string
  inputMode?: 'numeric' | 'text'
  onComplete?: (code: string) => void
}

let {
  length = 6, value = $bindable(''), disabled, invalid, autofocus, name,
  ariaLabel = 'Verification code', inputMode = 'numeric', onComplete,
  digitLabel = (position, total) => `Character ${position} of ${total}`,
}: Props = $props()
const size = $derived(Number.isSafeInteger(length) && length > 0 ? length : 6)
const inputs: HTMLInputElement[] = []
let composing = false
// 编辑中间一格时保留空位，外部替换整个值时重新紧排。
let draft = $state<string[]>([])
const code = $derived(cleanCode(value, size, inputMode))
const characters = $derived(Array.from(code))
const cells = $derived(draft.length === size && draft.join('') === code
  ? draft : Array.from({ length: size }, (_, i) => characters[i] ?? ''))

function move(index: number) {
  const target = inputs[cellIndex(index, size)]
  target?.focus()
  target?.select()
}

function update(index: number, text: string) {
  const chars = Array.from(cleanCode(text, size, inputMode))
  inputs[index].value = cells[index]
  if (text && !chars.length) return
  const start = chars.length === size ? 0 : index
  const next = cells.slice()
  if (!chars.length) next[start] = ''
  chars.slice(0, size - start).forEach((char, i) => next[start + i] = char)
  const changed = next.join('') !== value
  draft = next
  value = next.join('')
  move(start + chars.length)
  if (changed && next.every(Boolean)) onComplete?.(value)
}

function keydown(event: KeyboardEvent, index: number) {
  if (consumeCompositionKey(event, composing)) return
  if (event.key === 'ArrowLeft') move(index - 1)
  else if (event.key === 'ArrowRight') move(index + 1)
  else if (event.key === 'Backspace') {
    update(cells[index] ? index : cellIndex(index - 1, size), '')
    move(index - 1)
  } else return
  event.preventDefault()
}
</script>

<div role="group" aria-label={ariaLabel} dir="ltr" class="flex gap-2" data-complete={cells.every(Boolean) || undefined}>
  {#each cells as char, i (i)}
    <div class="cell min-w-0 flex-1" data-filled={!!char || undefined}>
      <!-- svelte-ignore a11y_autofocus (宿主显式选择后仅聚焦首格) -->
      <input bind:this={inputs[i]} value={char} {disabled} autofocus={autofocus && i === 0}
        class="h-14 w-full min-w-0 rounded-lg border border-input bg-card text-center font-mono text-2xl tabular-nums shadow-(--elevation-card) outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:opacity-50 aria-invalid:border-destructive"
        inputmode={inputMode} autocomplete={i === 0 ? 'one-time-code' : 'off'} spellcheck="false"
        aria-invalid={invalid} aria-label={digitLabel(i + 1, size)}
        onfocus={(e) => e.currentTarget.select()} onclick={(e) => e.currentTarget.select()}
        onkeydown={(e) => keydown(e, i)}
        oncompositionstart={() => composing = true}
        oncompositionend={(e) => { composing = false; update(i, e.currentTarget.value) }}
        oninput={(e) => { if (!composing && !(e instanceof InputEvent && e.isComposing)) update(i, e.currentTarget.value) }}
        onpaste={(e) => {
          e.preventDefault()
          const text = e.clipboardData?.getData('text/plain')
          if (text) update(i, text)
        }} />
    </div>
  {/each}
</div>
{#if name}<input type="hidden" {name} {value} {disabled} />{/if}

<style>
.cell::after {
  content: '';
  display: block;
  height: 2px;
  margin: 6px 16% 0;
  background: var(--border);
}
[data-filled]::after { background: var(--brand); }
[data-complete] .cell::after {
  margin-inline: 0;
  box-shadow: 0 0 9px var(--brand-mist);
}
[data-complete] .cell:not(:last-child)::after { margin-right: calc(-2 * var(--spacing)); }
@media (prefers-reduced-motion: no-preference) {
  .cell::after { transition: margin 220ms, background 160ms, box-shadow 220ms; }
}
</style>
