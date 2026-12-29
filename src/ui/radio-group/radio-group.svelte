<script module lang="ts">
import { createContext } from 'svelte'

export const [getVariant, setVariant] = createContext<() => 'default' | 'segmented'>()
</script>

<script lang="ts">
import { RadioGroup as RadioGroupPrimitive } from 'bits-ui'
import { cn } from '../../utils/utils.js'
import { tabsListVariants } from '../tabs/variants.js'

let {
  ref = $bindable(null),
  class: className,
  value = $bindable(''),
  variant = 'default',
  ...restProps
}: RadioGroupPrimitive.RootProps & { variant?: 'default' | 'segmented' } = $props()

setVariant(() => variant)
</script>

<RadioGroupPrimitive.Root
  bind:ref
  bind:value
  data-slot={variant === 'segmented' ? 'segmented-control' : 'radio-group'}
  data-variant={variant}
  class={cn(
    variant === 'segmented'
      ? tabsListVariants({ class: 'min-h-8 border border-border/60 bg-muted/75 p-0.5 dark:bg-background/70' })
      : 'grid gap-2 w-full',
    className,
  )}
  {...restProps} />
