<script lang="ts">
import { citationLink, type Citation } from './citation.js'
let { sources }: { sources: readonly Citation[] } = $props()
</script>

<ol aria-label="来源" class="space-y-1 text-xs leading-5 wrap-anywhere text-muted-foreground">
  {#each sources as source}
    {@const link = citationLink(source)}
    {#if link}
      <li>[{source.id}] <a href={link.href} target="_blank" rel="noopener noreferrer" class="text-brand hover:underline">{source.title}</a> · {link.domain}</li>
    {/if}
  {/each}
</ol>
