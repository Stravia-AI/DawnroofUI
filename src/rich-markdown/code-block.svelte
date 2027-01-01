<script lang="ts">
import type { SafeCodeBlock } from '../utils/safe-markdown.js'
import CopyButton from './copy-button.svelte'
import Diagram from './diagram.svelte'
import MathFormula from './math.svelte'
import { highlight } from './highlight.js'

let { block, streaming, bordered }: { block: SafeCodeBlock; streaming: boolean; bordered: boolean } = $props()
const language = $derived(block.language?.toLowerCase() ?? '')
const tokens = $derived(typeof document !== 'undefined' && !streaming && !block.incomplete && !block.math && language !== 'mermaid'
  ? highlight(block.code, language).catch(() => null) : null)
</script>

{#snippet sourceCode()}
  <pre class={['dawnroof-scroll overflow-auto bg-transparent font-technical text-sm leading-[1.58]',
    bordered ? 'p-3' : 'whitespace-pre-wrap wrap-anywhere']}><code class="bg-transparent p-0">{#await tokens}{block.code}{:then lines}{#if lines}{#each lines as line, i (line)}{i ? '\n' : ''}{#each line as token (token)}<span class={token.tone}>{token.text}</span>{/each}{/each}{:else}{block.code}{/if}{/await}</code></pre>
{/snippet}

{#if block.math}
  {#if block.incomplete}<pre class="overflow-auto rounded-lg bg-muted p-3 font-technical">$${block.code}</pre>
  {:else}<MathFormula source={block.code} display />{/if}
{:else}
  <div data-slot="rich-code-block" class={['min-w-0', bordered && 'overflow-hidden rounded-lg border border-border bg-muted/35']}>
    {#if language === 'mermaid' && !block.incomplete}
      <Diagram code={block.code} {bordered} {sourceCode} />
    {:else}
      <div class={['flex items-center justify-between text-xs text-muted-foreground', bordered && 'border-b border-border px-2 py-1']}>
        <span class="px-1 font-technical">{block.language || '文本'}</span>
        <CopyButton text={block.code} />
      </div>
      {@render sourceCode()}
    {/if}
  </div>
{/if}
