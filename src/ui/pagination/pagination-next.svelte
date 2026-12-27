<script lang="ts">
import { Pagination as PaginationPrimitive } from 'bits-ui'
import ChevronRightIcon from '@lucide/svelte/icons/chevron-right'
import { buttonVariants } from '../button/index.js'
import { cn } from '../../utils/utils.js'

let { label = 'Next', ariaLabel = label, ref = $bindable(null), class: className, children, ...restProps }: PaginationPrimitive.NextButtonProps & { label?: string; ariaLabel?: string } = $props()
</script>

<PaginationPrimitive.NextButton
  bind:ref
  aria-label={ariaLabel}
  class={cn(buttonVariants({ variant: 'ghost', size: 'default' }), 'pr-1.5!', className)}
  {...restProps}>
  {#if children}
    {@render children()}
  {:else}
    <span class="cn-pagination-next-text hidden sm:block">{label}</span>
    <ChevronRightIcon data-icon="inline-end" />
  {/if}
</PaginationPrimitive.NextButton>
