<script lang="ts">
import type { Snippet } from 'svelte'
import { Badge } from '../ui/badge/index.js'
import { Avatar } from '../ui/avatar/index.js'

interface Props {
  name: string
  identifier: string
  verified?: boolean
  lastLogin?: string
  icon?: Snippet
  actions?: Snippet
  labels?: Partial<Record<'verified' | 'unverified' | 'lastLogin', string>>
}
let { name, identifier, verified, lastLogin, icon, actions, labels = {} }: Props = $props()
</script>

<div data-slot="connected-identity-row" class="flex flex-wrap items-center gap-3 py-3 text-sm">
  <div class="flex min-w-0 flex-1 basis-52 items-center gap-3">
    {#if icon}
      <span aria-hidden="true" class="grid size-10 shrink-0 place-items-center rounded-full bg-muted">{@render icon()}</span>
    {:else}
      <Avatar {name} />
    {/if}
    <div class="min-w-0 wrap-anywhere">
      <div class="flex flex-wrap items-center gap-2 font-medium">{name}
        <Badge variant={verified ? 'success' : 'warning'}>{verified ? labels.verified ?? 'Verified' : labels.unverified ?? 'Unverified'}</Badge>
      </div>
      <p class="text-muted-foreground">{identifier}</p>
      {#if lastLogin}<p class="text-xs text-muted-foreground">{labels.lastLogin ?? 'Last sign-in:'} {lastLogin}</p>{/if}
    </div>
  </div>
  {#if actions}<div class="ml-auto flex flex-wrap gap-2">{@render actions()}</div>{/if}
</div>
