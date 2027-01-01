<script lang="ts">
import type { Snippet } from 'svelte'
import { cn } from '../utils/utils.js'

let {
  role, layout = 'bubble', density = 'comfortable', state = 'done', header, children, meta, actions,
  class: className, bubbleClass, 'aria-label': label,
}: {
  role: 'user' | 'assistant' | 'system' | 'tool'
  layout?: 'bubble' | 'document'
  density?: 'comfortable' | 'compact'
  state?: 'streaming' | 'done' | 'aborted' | 'error'
  header?: Snippet
  children: Snippet
  meta?: Snippet
  actions?: Snippet
  class?: string
  bubbleClass?: string
  'aria-label'?: string
} = $props()
</script>

<article data-slot="chat-message" data-role={role} data-layout={layout} data-density={density} data-state={state}
  aria-label={label} aria-busy={state === 'streaming'}
  class={cn('min-w-0 wrap-anywhere text-sm leading-[1.58] text-foreground', density === 'compact' && 'leading-5',
    role === 'system' && 'text-center text-xs text-muted-foreground', role === 'tool' && 'text-muted-foreground', className)}>
  <div data-slot="chat-message-bubble" class={cn(role === 'user' && (layout === 'bubble'
    ? 'ms-auto w-fit max-w-[85%] rounded-lg bg-muted px-4 py-3'
    : 'border-s-2 border-brand ps-3 py-2'), role === 'user' && density === 'compact' && 'py-1', bubbleClass)}>
    {#if header}<header class="mb-2 flex items-center gap-2 text-xs font-medium">{@render header()}</header>{/if}
    <div class={role === 'user' ? 'whitespace-pre-wrap' : 'space-y-3'}>{@render children()}</div>
  </div>
  {#if meta || actions}
    <footer class={['flex flex-wrap items-center gap-2 text-xs text-muted-foreground',
      role === 'user' ? 'mt-1.5 justify-end' : 'mt-3']}>
      {@render meta?.()}{@render actions?.()}
    </footer>
  {/if}
</article>
