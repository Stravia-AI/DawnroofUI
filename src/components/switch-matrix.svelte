<script lang="ts">
import { Switch } from '../ui/switch/index.js'
import type { SwitchMatrixProps } from './settings-types.js'

let { items, columns = 2, ariaLabel, onchange }: SwitchMatrixProps = $props()
const id = $props.id()
</script>

<div class="matrix" data-slot="switch-matrix" role="group" aria-label={ariaLabel}>
  <div class="grid gap-2" data-columns={columns}>
    {#each items as item, i (item.id)}
      <div class="flex min-h-11 min-w-0 items-center gap-4 rounded-lg bg-muted/55 px-3 py-2.5">
        <div class="min-w-0 flex-1 wrap-anywhere">
          <label for="{id}-{i}" class="block text-sm font-medium">{item.label}</label>
          {#if item.description}<p id="{id}-{i}-hint" class="text-xs text-muted-foreground">{item.description}</p>{/if}
        </div>
        <Switch id="{id}-{i}" checked={item.checked} disabled={item.disabled} name={item.name}
          aria-describedby={item.description ? `${id}-${i}-hint` : undefined}
          onCheckedChange={(checked) => onchange?.(item.id, checked)} />
      </div>
    {/each}
  </div>
</div>

<style>
.matrix { container: switch-matrix / inline-size; }
@container switch-matrix (min-width: 26rem) {
  [data-columns='2'] { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
