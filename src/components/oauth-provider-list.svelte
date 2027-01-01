<script lang="ts">
import type { OAuthProviderItem } from './identity-types.js'
import type { Snippet } from 'svelte'
import { Button } from '../ui/button/index.js'
import { Spinner } from '../ui/spinner/index.js'
import OAuthProviderIcon from './oauth-provider-icon.svelte'

interface Props {
  providers: readonly OAuthProviderItem[]
  layout?: 'stack' | 'grid' | 'compact'
  customIcon?: Snippet<[OAuthProviderItem]>
  onSelect: (id: string) => void
}
let { providers, layout = 'stack', customIcon, onSelect }: Props = $props()
const compact = $derived(layout === 'compact')
</script>

<div data-slot="oauth-provider-list" class={compact ? 'flex flex-wrap justify-center gap-1' : 'grid gap-2'}
  class:grid-cols-2={layout === 'grid'}>
  {#each providers as provider (provider.id)}
    {@const title = provider.hint ? `${provider.label} · ${provider.hint}` : provider.label}
    <Button type="button" variant="outline" size={compact ? 'icon' : 'default'}
      class={compact ? 'size-10' : [
        'h-auto min-h-11 min-w-0 justify-start gap-3 py-2 text-left whitespace-normal',
        layout === 'grid' && 'last:odd:col-span-2',
      ]}
      aria-label={compact ? provider.label : undefined} title={compact ? title : undefined}
      disabled={provider.disabled || provider.loading} aria-busy={provider.loading} onclick={() => onSelect(provider.id)}>
      <span aria-hidden="true" class="grid size-5 shrink-0 place-items-center [&>svg]:size-5">
        {#if provider.loading}
          <Spinner />
        {:else if provider.icon === 'custom' && customIcon}
          {@render customIcon(provider)}
        {:else}
          <OAuthProviderIcon icon={provider.icon} />
        {/if}
      </span>
      {#if !compact}
        <span class="min-w-0 wrap-anywhere">{provider.label}
          {#if provider.hint}<span class="block text-xs font-normal text-muted-foreground">{provider.hint}</span>{/if}
        </span>
      {/if}
    </Button>
  {/each}
</div>
