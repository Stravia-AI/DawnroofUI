<script lang="ts">
import { Input } from '../input/index.js'
import { cn } from '../../utils/utils.js'
import type { InputProps } from '../input/props.js'

let { ref = $bindable(null), value = $bindable(''), class: className, ...restProps }: InputProps = $props()
</script>

<Input
  bind:ref
  bind:value
  data-slot="sidebar-input"
  data-sidebar="input"
  class={cn('h-8 w-full bg-background shadow-none', className)}
  {...restProps} />
