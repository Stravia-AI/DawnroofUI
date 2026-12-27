<script lang="ts">
import { Separator } from '../separator/index.js'
import { cn } from '../../utils/utils.js'
import type { Separator as SeparatorPrimitive } from 'bits-ui'

let { ref = $bindable(null), class: className, ...restProps }: SeparatorPrimitive.RootProps = $props()
</script>

<Separator bind:ref data-slot="item-separator" orientation="horizontal" class={cn('my-2', className)} {...restProps} />
