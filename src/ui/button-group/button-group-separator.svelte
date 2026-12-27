<script lang="ts">
import { Separator } from '../separator/index.js'
import { cn } from '../../utils/utils.js'
import type { Separator as SeparatorPrimitive } from 'bits-ui'

let {
  ref = $bindable(null),
  class: className,
  orientation = 'vertical',
  ...restProps
}: SeparatorPrimitive.RootProps = $props()
</script>

<Separator
  bind:ref
  data-slot="button-group-separator"
  {orientation}
  class={cn(
    'bg-input relative self-stretch data-horizontal:mx-px data-horizontal:w-auto data-vertical:my-px data-vertical:h-auto',
    className,
  )}
  {...restProps} />
