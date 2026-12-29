<script lang="ts">
import { copyText } from '../src'
import Copy from '@lucide/svelte/icons/copy'
let { text, label = '复制' }: { text: string; label?: string } = $props()
let status = $state('')
let block: HTMLElement
let timer: ReturnType<typeof setTimeout>
async function copy(trigger: HTMLElement) {
  clearTimeout(timer)
  try {
    await copyText(text, trigger)
    status = '已复制'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(block)
    window.getSelection()?.removeAllRanges()
    window.getSelection()?.addRange(range)
    status = '请手动复制'
  }
  timer = setTimeout(() => status = '', 2200)
}
</script>
<div class="flex items-start rounded-lg bg-muted text-xs">
  <button type="button" class="order-last m-1 flex shrink-0 items-center gap-1 rounded-md bg-background px-2 py-1.5 hover:text-brand min-h-11 md:min-h-7" onclick={e => copy(e.currentTarget)} aria-live="polite"><Copy class="size-3.5" />{status || label}</button>
  <pre class="dawnroof-scroll max-h-52 min-w-0 flex-1 overflow-auto py-3 pl-4 pr-2 leading-5"><code bind:this={block}>{text}</code></pre>
</div>
