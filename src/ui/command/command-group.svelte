<script lang="ts">
import { Command as CommandPrimitive, useId } from 'bits-ui'
import { cn } from '../../utils/utils.js'

let {
  ref = $bindable(null),
  class: className,
  children,
  heading,
  value,
  ...restProps
}: CommandPrimitive.GroupProps & { heading?: string } = $props()
</script>

<CommandPrimitive.Group
  bind:ref
  data-slot="command-group"
  class={cn(
    'flex shrink-0 flex-col gap-1 text-foreground',
    className,
  )}
  value={value ?? heading ?? `----${useId()}`}
  {...restProps}>
  {#if heading}
    <CommandPrimitive.GroupHeading class="px-2.5 pt-1.5 pb-0.5 text-xs font-semibold text-muted-foreground">
      {heading}
    </CommandPrimitive.GroupHeading>
  {/if}
  <CommandPrimitive.GroupItems class="flex flex-col gap-1" {children} />
</CommandPrimitive.Group>
