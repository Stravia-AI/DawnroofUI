<script lang="ts">
import { copyText } from '../src'
import Copy from '@lucide/svelte/icons/copy'
let { text, label = '复制', language = 'TypeScript' }: { text: string; label?: string; language?: string } = $props()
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
<div class="rounded-lg bg-muted text-xs">
  <div class="flex items-center justify-between px-3 pt-1 text-muted-foreground">
    <span>{language}</span>
    <button type="button" class="flex min-h-11 items-center gap-1 rounded-md px-2 hover:bg-background hover:text-brand md:min-h-7" onclick={e => copy(e.currentTarget)} aria-live="polite"><Copy class="size-3.5" />{status || label}</button>
  </div>
  <pre class="dawnroof-scroll max-h-96 w-full overflow-auto px-3 pt-1 pb-3 leading-5"><code bind:this={block}>{text}</code></pre>
</div>
