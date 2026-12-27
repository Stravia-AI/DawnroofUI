<script lang="ts">
import { Checkbox as CheckboxPrimitive } from 'bits-ui'
import CheckIcon from '@lucide/svelte/icons/check'
import MinusIcon from '@lucide/svelte/icons/minus'
import { cn, type WithoutChildrenOrChild } from '../../utils/utils.js'

let {
  ref = $bindable(null),
  checked = $bindable(false),
  indeterminate = $bindable(false),
  class: className,
  ...restProps
}: WithoutChildrenOrChild<CheckboxPrimitive.RootProps> = $props()
</script>

<CheckboxPrimitive.Root
  bind:ref
  data-slot="checkbox"
  class={cn(
    'flex size-4 items-center justify-center rounded-[4px] border border-input transition-colors duration-[140ms] group-has-disabled/field:opacity-50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-brand dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:border-brand data-checked:bg-brand data-checked:text-brand-foreground dark:data-checked:bg-brand peer relative shrink-0 outline-none disabled:cursor-not-allowed disabled:opacity-50',
    'data-[state=indeterminate]:border-brand data-[state=indeterminate]:bg-brand data-[state=indeterminate]:text-brand-foreground dark:data-[state=indeterminate]:bg-brand',
    className,
  )}
  bind:checked
  bind:indeterminate
  {...restProps}>
  {#snippet children({ checked, indeterminate })}
    <div data-slot="checkbox-indicator" class="[&>svg]:size-3.5 grid place-content-center text-current transition-none">
      {#if checked}
        <CheckIcon />
      {:else if indeterminate}
        <MinusIcon />
      {/if}
    </div>
  {/snippet}
</CheckboxPrimitive.Root>
