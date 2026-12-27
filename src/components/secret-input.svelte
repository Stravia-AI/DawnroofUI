<script lang="ts">
import SecretToggle from '../internal/secret-toggle.svelte'
import type { ComponentProps, Snippet } from 'svelte'

import { Input } from '../ui/input/index.js'
import * as InputGroup from '../ui/input-group/index.js'

type Props = Omit<ComponentProps<typeof Input>, 'type' | 'files'> & {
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
  ...props
}: Props = $props()
let revealed = $derived.by(() => {
  void resetKey
  return false
})
</script>

<InputGroup.Root>
  <InputGroup.Input {...props} bind:value bind:ref {disabled} type={revealed ? 'text' : 'password'} />
  <InputGroup.Addon align="inline-end">
    <SecretToggle bind:revealed {disabled} {showLabel} {hideLabel} controls={props.id} />
    {@render actions?.()}
  </InputGroup.Addon>
</InputGroup.Root>
