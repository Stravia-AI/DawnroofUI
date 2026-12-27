<script lang="ts">
import type { Label as LabelPrimitive } from 'bits-ui'

import { Label } from '../label/index.js'
import FieldHelp from './field-help.svelte'
import { cn } from '../../utils/utils.js'

let {
  ref = $bindable(null),
  class: className,
  children,
  hint,
  hintLabel,
  ...restProps
}: LabelPrimitive.RootProps & { hint?: string; hintLabel?: string } = $props()
</script>

<div data-slot="field-label" class="group/field-label min-w-0">
  <div class="flex w-fit min-w-0 max-w-full items-center gap-2 wrap-anywhere">
    <Label
      bind:ref
      class={cn(
        'min-w-0 group-data-[disabled=true]/field:opacity-50 has-data-checked:border-brand/30 has-data-checked:bg-brand/5 has-[>[data-slot=field]]:rounded-lg has-[>[data-slot=field]]:border *:data-[slot=field]:p-2.5 dark:has-data-checked:border-brand/20 dark:has-data-checked:bg-brand/10 peer/field-label w-fit leading-snug has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col',
        className,
      )}
      {...restProps}>
      {@render children?.()}
    </Label>
    {#if hint}<FieldHelp {hint} label={hintLabel} />{/if}
  </div>
</div>
