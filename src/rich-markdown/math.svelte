<script lang="ts">
import { renderMath } from './math.js'

const browser = typeof document !== 'undefined'
let { source, display = false }: { source: string; display?: boolean } = $props()

async function render(text: string, block: boolean) {
  const [html] = await Promise.all([renderMath(text, block), import('katex/dist/katex.min.css')])
  return html
}
</script>

<span class={display ? 'dawnroof-scroll block overflow-x-auto' : undefined}>
  {#if browser}
    {#await render(source, display)}
      <code>{source}</code>
    {:then html}
      {@html html}
    {:catch}
      <code class="whitespace-pre-wrap">{source}</code>
      <small class="ms-1 text-muted-foreground">公式无法显示</small>
    {/await}
  {:else}<code>{source}</code>{/if}
</span>
