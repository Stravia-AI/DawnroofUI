<script lang="ts">
import type { PermissionGroup, PermissionValue } from './identity-types.js'
import { Badge } from '../ui/badge/index.js'
import { Button } from '../ui/button/index.js'
import { SegmentedControl } from '../ui/segmented-control/index.js'

interface Props {
  groups: readonly PermissionGroup[]
  values: Readonly<Partial<Record<string, PermissionValue>>>
  onChange: (id: string, value: PermissionValue) => void
  readonly?: boolean
  disabled?: boolean
  labels?: Partial<Record<PermissionValue | 'source' | 'effective' | 'reset' | 'empty', string>>
}
let { groups, values, onChange, readonly, disabled, labels = {} }: Props = $props()
const text = $derived({ inherit: 'Inherit', allow: 'Allow', deny: 'Deny', source: 'Role:', effective: 'Effective:',
  reset: 'Restore inheritance', empty: 'No permissions', ...labels })
const states = ['inherit', 'allow', 'deny'] as const
const options = $derived(states.map(value => ({ value, label: text[value] })))
const uid = $props.id()
</script>

<div data-slot="permission-matrix" class="grid gap-5 text-sm wrap-anywhere">
  {#each groups as group, i (group.id)}
    <section aria-labelledby="{uid}-{i}">
      <h3 id="{uid}-{i}" class="rounded-md bg-muted/60 px-3 py-2 font-medium">{group.label}</h3>
      <div class="divide-y">
        {#each group.items as item, j (item.id)}
          {@const id = `${uid}-${i}-${j}`}
          {@const value = Object.hasOwn(values, item.id) ? values[item.id] ?? 'inherit' : 'inherit'}
          {@const effective = value === 'inherit' ? item.inherited : value}
          {@const locked = readonly || disabled || item.disabled}
          <div class="flex flex-wrap items-center gap-3 px-3 py-4">
            <div class="min-w-0 flex-1 basis-40">
              <p id={id} class="font-medium">{item.label}</p>
              <div id="{id}-hint" class="text-xs text-muted-foreground">
                {#if item.description}<p class="mt-1">{item.description}</p>{/if}
                <p class="mt-1">{text.source} {text[item.inherited]}</p>
              </div>
            </div>
            <div class="grid max-w-full gap-2">
              <SegmentedControl {options} {value} ariaLabelledby={id} ariaDescribedby="{id}-hint" disabled={locked}
                class="h-auto max-w-full flex-wrap [&>button]:h-auto [&>button]:whitespace-normal"
                onValueChange={next => onChange(item.id, next)} />
              <div class="flex flex-wrap items-center justify-between gap-1">
                <span aria-live="polite">
                  <Badge variant={effective === 'deny' ? 'destructive' : 'success'}>{text.effective} {text[effective]}</Badge>
                </span>
                {#if !readonly}
                  <Button type="button" variant="ghost" size="xs" class="h-auto whitespace-normal text-muted-foreground disabled:opacity-100"
                    disabled={locked || value === 'inherit'} aria-label="{text.reset}: {item.label}"
                    onclick={() => onChange(item.id, 'inherit')}>{text.reset}</Button>
                {/if}
              </div>
            </div>
          </div>
        {:else}
          <p class="px-3 py-4 text-muted-foreground">{text.empty}</p>
        {/each}
      </div>
    </section>
  {:else}
    <p class="text-muted-foreground">{text.empty}</p>
  {/each}
</div>
