<script lang="ts">
import { Button } from '../ui/button/index.js'
import type { SettingsTileProps } from './settings-types.js'

let {
  title, description, span = 'full', dirty = false, dirtyLabel = '未保存修改', saving = false,
  saveLabel = '保存', undoLabel = '撤销', onsave, onundo, actions, children,
}: SettingsTileProps = $props()
const id = $props.id()
</script>

<section data-slot="settings-tile" data-span={span} class="dawnroof-ledger-surface min-w-0 wrap-anywhere @[44rem]/settings-ledger:h-full" aria-labelledby={id} aria-busy={saving || undefined}>
  <div class="mb-3 flex min-h-7 flex-wrap items-center justify-between gap-2">
    <div class="min-w-0">
      <h2 {id} class="text-base font-semibold">{title}</h2>
      {#if description}<p class="mt-1 text-xs text-muted-foreground">{description}</p>{/if}
    </div>
    {#if actions || dirty}
      <div class="ms-auto flex flex-wrap items-center justify-end gap-2">
        {@render actions?.()}
        {#if dirty}
          <span role="status" class="text-xs text-warning">{dirtyLabel}</span>
          {#if onundo}<Button type="button" size="sm" variant="ghost" disabled={saving} onclick={onundo}>{undoLabel}</Button>{/if}
          {#if onsave}<Button type="button" size="sm" disabled={saving} onclick={onsave}>{saveLabel}</Button>{/if}
        {/if}
      </div>
    {/if}
  </div>
  {@render children()}
</section>

<style>
@container settings-ledger (min-width: 44rem) {
  [data-span='full'] { grid-column: 1 / -1; }
  [data-span='wide'] { grid-column: span 7; }
  [data-span='narrow'] { grid-column: span 5; }
  [data-span='half'] { grid-column: span 6; }
}
</style>
