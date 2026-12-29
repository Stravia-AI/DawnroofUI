<script lang="ts">
import { Pagination as PaginationPrimitive } from 'bits-ui'
import ChevronLeftIcon from '@lucide/svelte/icons/chevron-left'
import { cn } from '../../utils/utils.js'
import { buttonVariants } from '../button/index.js'

let { label = 'Previous', ariaLabel = label, ref = $bindable(null), class: className, children, ...restProps }: PaginationPrimitive.PrevButtonProps & { label?: string; ariaLabel?: string } = $props()
</script>

{#snippet Fallback()}
  <ChevronLeftIcon class="size-4" />
  <span>{label}</span>
{/snippet}

<PaginationPrimitive.PrevButton
  bind:ref
  aria-label={ariaLabel}
  class={cn(buttonVariants({ variant: 'ghost' }), 'pl-1.5!', className)}
  {...restProps}>
  {#if children}
    {@render children?.()}
  {:else}
    {@render Fallback()}
  {/if}
</PaginationPrimitive.PrevButton>
