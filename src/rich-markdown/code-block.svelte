<script lang="ts">
import type { SafeCodeBlock } from '../utils/safe-markdown.js'
import CopyButton from './copy-button.svelte'
import Diagram from './diagram.svelte'
import MathFormula from './math.svelte'
import { highlight } from './highlight.js'

let { block, streaming }: { block: SafeCodeBlock; streaming: boolean } = $props()
const language = $derived(block.language?.toLowerCase() ?? '')
const tokens = $derived(typeof document !== 'undefined' && !streaming && !block.incomplete && !block.math && language !== 'mermaid'
  ? highlight(block.code, language).catch(() => null) : null)
</script>

{#if block.math}
  {#if block.incomplete}<pre class="overflow-auto rounded-lg bg-muted p-3 font-technical">$${block.code}</pre>
  {:else}<MathFormula source={block.code} display />{/if}
{:else}
  <div class="min-w-0 overflow-hidden rounded-lg border border-border bg-muted/35"
    style:--diagram-surface={language === 'mermaid' ? 'color-mix(in srgb, var(--muted) 35%, var(--card))' : undefined}>
    {#if language === 'mermaid' && !block.incomplete}
      <Diagram code={block.code} />
    {:else}
      <div class="flex items-center justify-between border-b border-border px-2 py-1 text-xs text-muted-foreground">
        <span class="px-1 font-technical">{block.language || '文本'}</span>
        <CopyButton text={block.code} />
      </div>
      <pre class="dawnroof-scroll overflow-auto p-3 font-technical text-xs leading-5"><code>{#await tokens}{block.code}{:then lines}{#if lines}{#each lines as line, i}{i ? '\n' : ''}{#each line as token}<span class={token.tone}>{token.text}</span>{/each}{/each}{:else}{block.code}{/if}{/await}</code></pre>
    {/if}
  </div>
{/if}
