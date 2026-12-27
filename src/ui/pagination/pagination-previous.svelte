<script lang="ts">
import { Pagination as PaginationPrimitive } from 'bits-ui'
import ChevronLeftIcon from '@lucide/svelte/icons/chevron-left'
import { buttonVariants } from '../button/index.js'
import { cn } from '../../utils/utils.js'

let { label = 'Previous', ariaLabel = label, ref = $bindable(null), class: className, children, ...restProps }: PaginationPrimitive.PrevButtonProps & { label?: string; ariaLabel?: string } = $props()
</script>

<PaginationPrimitive.PrevButton
  bind:ref
  aria-label={ariaLabel}
  class={cn(buttonVariants({ variant: 'ghost', size: 'default' }), 'pl-1.5!', className)}
  {...restProps}>
  {#if children}
    {@render children()}
  {:else}
    <ChevronLeftIcon data-icon="inline-start" />
    <span class="cn-pagination-previous-text hidden sm:block">{label}</span>
  {/if}
</PaginationPrimitive.PrevButton>
