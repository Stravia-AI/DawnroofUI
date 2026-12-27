<script lang="ts">

import { cn } from '../../utils/utils.js'
import { buttonVariants, type ButtonProps } from './variants.js'

let {
  class: className,
  variant = 'default',
  size = 'default',
  ref = $bindable(null),
  href = undefined,
  type = 'button',
  disabled,
  children,
  ...restProps
}: ButtonProps = $props()
</script>

{#if href}
  {#if disabled}
    <a
      bind:this={ref}
      data-slot="button"
      class={cn(buttonVariants({ variant, size }), className)}
      aria-disabled="true"
      role="link"
      tabindex={-1}
      {...restProps}>
      {@render children?.()}
    </a>
  {:else}
    <a
      bind:this={ref}
      data-slot="button"
      class={cn(buttonVariants({ variant, size }), className)}
      {href}
      {...restProps}>
      {@render children?.()}
    </a>
  {/if}
{:else}
  <button
    bind:this={ref}
    data-slot="button"
    class={cn(buttonVariants({ variant, size }), className)}
    {type}
    {disabled}
    {...restProps}>
    {@render children?.()}
  </button>
{/if}
