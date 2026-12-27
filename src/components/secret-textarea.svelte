<script lang="ts">
import SecretToggle from '../internal/secret-toggle.svelte'
import type { Snippet } from 'svelte'
import type { HTMLTextareaAttributes } from 'svelte/elements'

import { cn } from '../utils/utils.js'
import * as InputGroup from '../ui/input-group/index.js'

type Props = HTMLTextareaAttributes & {
  ref?: HTMLTextAreaElement | null
  resetKey?: unknown
  showLabel?: string
  hideLabel?: string
  actions?: Snippet
}

let {
  value = $bindable(),
  ref = $bindable(null),
  resetKey,
  showLabel,
  hideLabel,
  actions,
  disabled,
  class: className,
  ...props
}: Props = $props()
let revealed = $derived.by(() => {
  void resetKey
  return false
})
</script>

<InputGroup.Root>
  <InputGroup.Textarea
    {...props}
    bind:value
    bind:ref
    {disabled}
    class={cn('dawnroof-scroll min-h-28 font-technical', className)}
    data-secret-masked={!revealed || undefined} />
  <InputGroup.Addon align="block-end" class="justify-end">
    <SecretToggle bind:revealed {disabled} {showLabel} {hideLabel} controls={props.id} />
    {@render actions?.()}
  </InputGroup.Addon>
</InputGroup.Root>

<style>
:global([data-secret-masked]) {
  color: transparent;
  caret-color: var(--foreground);
}

@supports (-webkit-text-security: disc) {
  :global([data-secret-masked]) {
    color: inherit;
    -webkit-text-security: disc;
  }
}
</style>
