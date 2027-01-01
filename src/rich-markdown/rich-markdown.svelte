<script lang="ts">
import SafeMarkdown from '../components/safe-markdown.svelte'
import type { Citation } from './citation.js'
import CitationBadge from './citation-badge.svelte'
import CodeBlock from './code-block.svelte'
import MathFormula from './math.svelte'

let { markdown, streaming = false, sources = [], class: className }: {
  markdown: string
  streaming?: boolean
  sources?: readonly Citation[]
  class?: string
} = $props()
const citations = $derived(new Map(sources.map(source => [source.id, source])))
</script>

<SafeMarkdown {markdown} class={className} emptyLabel="" blockedImageLabel={n => `已拦截 ${n} 张外部图片`}>
  {#snippet codeBlock(block)}<CodeBlock {block} {streaming} />{/snippet}
  {#snippet inlineMath(source)}<MathFormula {source} />{/snippet}
  {#snippet inlineText(text)}
    {#each text.split(/(\[[1-9]\d{0,8}\])/g) as part, i}
      {@const source = i % 2 ? citations.get(Number(part.slice(1, -1))) : undefined}
      {#if source}<CitationBadge {source} />{:else}{part}{/if}
    {/each}
  {/snippet}
</SafeMarkdown>
