<script lang="ts">
import type { Snippet } from 'svelte'

let { role, layout = 'bubble', density = 'comfortable', state = 'done', header, children, meta, actions }: {
  role: 'user' | 'assistant' | 'system' | 'tool'
  layout?: 'bubble' | 'document'
  density?: 'comfortable' | 'compact'
  state?: 'streaming' | 'done' | 'aborted' | 'error'
  header?: Snippet
  children: Snippet
  meta?: Snippet
  actions?: Snippet
} = $props()
</script>

<article data-slot="chat-message" data-role={role} data-layout={layout} data-density={density} data-state={state}
  aria-busy={state === 'streaming'}
  class={['min-w-0 wrap-anywhere text-foreground', density === 'compact' ? 'py-1.5 text-[13px] leading-5' : 'py-3 text-sm leading-6',
    role === 'system' && 'text-center text-xs text-muted-foreground', role === 'tool' && 'text-muted-foreground']}>
  <div class={[role === 'user' && (layout === 'bubble'
    ? 'ms-auto w-fit max-w-[86%] rounded-xl rounded-br-sm bg-brand-selected px-3.5'
    : 'border-s-2 border-brand ps-3'), role === 'user' && (density === 'compact' ? 'py-1' : 'py-2')]}>
    {#if header}<header class="mb-1.5 flex items-center gap-2 text-xs font-medium">{@render header()}</header>{/if}
    <div class={role === 'user' ? 'whitespace-pre-wrap' : undefined}>{@render children()}</div>
    {#if meta || actions}
      <footer class="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {@render meta?.()}{@render actions?.()}
      </footer>
    {/if}
  </div>
</article>
