<script lang="ts">
import { Select as SelectPrimitive } from 'bits-ui'
import { cn } from '../../utils/utils.js'

let { ref = $bindable(null), class: className, ...restProps }: SelectPrimitive.GroupProps = $props()
</script>

<SelectPrimitive.Group bind:ref data-slot="select-group" class={cn('flex shrink-0 flex-col gap-1 p-0', className)} {...restProps} />
