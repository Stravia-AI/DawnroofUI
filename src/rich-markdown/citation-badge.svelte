<script lang="ts">
import * as Popover from '../ui/popover/index.js'
import { citationLink, type Citation } from './citation.js'

let { source }: { source: Citation } = $props()
const link = $derived(citationLink(source))
</script>

{#if link}
  <Popover.Root>
    <Popover.Trigger openOnHover openDelay={250} aria-label={`来源 ${source.id}`} class="mx-0.5 rounded bg-brand-soft px-1 align-super text-[10px] leading-4 font-medium text-brand hover:underline">[{source.id}]</Popover.Trigger>
    <Popover.Content class="max-w-[calc(100vw-2rem)] gap-1 wrap-anywhere motion-reduce:animate-none">
      <span class="text-xs text-muted-foreground">{link.domain}</span>
      <a href={link.href} target="_blank" rel="noopener noreferrer" class="font-medium text-brand hover:underline">{source.title}</a>
      {#if source.excerpt}<p class="text-xs leading-5 text-muted-foreground">{source.excerpt}</p>{/if}
    </Popover.Content>
  </Popover.Root>
{:else}[{source.id}]{/if}
