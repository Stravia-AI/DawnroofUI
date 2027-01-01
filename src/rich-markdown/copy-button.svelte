<script lang="ts">
import { Button } from '../ui/button/index.js'
import Copy from '@lucide/svelte/icons/copy'
import { copyText } from '../utils/clipboard.js'

let { text }: { text: string } = $props()
let feedback = $state('')
$effect(() => {
  if (!feedback) return
  const timer = setTimeout(() => feedback = '', 1200)
  return () => clearTimeout(timer)
})
async function copy(event: MouseEvent & { currentTarget: HTMLButtonElement | HTMLAnchorElement }) {
  try {
    await copyText(text, event.currentTarget)
    feedback = '已复制'
  } catch {
    feedback = '复制失败'
  }
}
</script>

<Button variant="ghost" size="xs" onclick={copy}><Copy /><span aria-live="polite">{feedback || '复制'}</span></Button>
