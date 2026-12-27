<script lang="ts" generics="T extends string">
import type { SegmentedControlProps } from './props.js'
import * as RadioGroup from '../radio-group/index.js'

let {
  options,
  value,
  onValueChange,
  id,
  ariaLabel,
  ariaLabelledby,
  ariaDescribedby,
  disabled = false,
  busy = false,
  class: className,
  ref = $bindable(null),
}: SegmentedControlProps<T> = $props()

function select(next: string) {
  const option = options.find((item) => item.value === next)
  if (option && !option.disabled && !disabled && next !== value) onValueChange(option.value)
}
</script>

<RadioGroup.Root
  bind:ref
  bind:value={() => value, select}
  {id}
  {disabled}
  required
  orientation="horizontal"
  variant="segmented"
  class={className}
  aria-label={ariaLabel}
  aria-labelledby={ariaLabelledby}
  aria-describedby={ariaDescribedby}
  aria-busy={busy || undefined}>
  {#each options as option (option.value)}
    <RadioGroup.Item value={option.value} disabled={option.disabled}>{option.label}</RadioGroup.Item>
  {/each}
</RadioGroup.Root>
