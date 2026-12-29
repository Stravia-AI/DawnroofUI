<script lang="ts">
import { Pagination as PaginationPrimitive } from 'bits-ui'
import ChevronRightIcon from '@lucide/svelte/icons/chevron-right'
import { cn } from '../../utils/utils.js'
import { buttonVariants } from '../button/index.js'

let { label = 'Next', ariaLabel = label, ref = $bindable(null), class: className, children, ...restProps }: PaginationPrimitive.NextButtonProps & { label?: string; ariaLabel?: string } = $props()
</script>

{#snippet Fallback()}
  <span>{label}</span>
  <ChevronRightIcon class="size-4" />
{/snippet}

<PaginationPrimitive.NextButton
  bind:ref
  aria-label={ariaLabel}
  class={cn(buttonVariants({ variant: 'ghost' }), 'pr-1.5!', className)}
  {...restProps}>
  {#if children}
    {@render children?.()}
  {:else}
    {@render Fallback()}
  {/if}
</PaginationPrimitive.NextButton>
