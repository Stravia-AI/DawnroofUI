<script lang="ts">
import type { OAuthProviderItem } from './identity-types.js'
import type { Snippet } from 'svelte'
import { Button } from '../ui/button/index.js'
import { Spinner } from '../ui/spinner/index.js'

interface Props {
  providers: readonly OAuthProviderItem[]
  layout?: 'stack' | 'grid'
  customIcon?: Snippet<[OAuthProviderItem]>
  onSelect: (id: string) => void
}
let { providers, layout = 'stack', customIcon, onSelect }: Props = $props()
</script>

<div data-slot="oauth-provider-list" class="grid gap-2" class:grid-cols-2={layout === 'grid'}>
  {#each providers as provider (provider.id)}
    {@const icon = provider.icon}
    <Button type="button" variant="outline" class="h-auto min-h-11 min-w-0 justify-start gap-3 py-2 text-left whitespace-normal"
      disabled={provider.disabled || provider.loading} aria-busy={provider.loading} onclick={() => onSelect(provider.id)}>
      <span aria-hidden="true" class="grid size-5 shrink-0 place-items-center [&>svg]:size-5">
        {#if provider.loading}
          <Spinner />
        {:else if icon === 'custom' && customIcon}
          {@render customIcon(provider)}
        {:else}
          <svg viewBox="0 0 24 24" fill="currentColor">
            {#if icon === 'wechat'}
              <path fill-rule="evenodd" d="M15 8a9 8 0 0 0-7 8l-1-.2L3 18l1-4A8 7 0 1 1 16 8ZM5 8a1 1 0 1 0 2 0 1 1 0 1 0-2 0m6 0a1 1 0 1 0 2 0 1 1 0 1 0-2 0M21 19l1 3-4-1.6A7 6 0 1 1 21 19Zm-9-6a1 1 0 1 0 2 0 1 1 0 1 0-2 0m5 0a1 1 0 1 0 2 0 1 1 0 1 0-2 0" />
            {:else if icon === 'qq'}
              <path fill-rule="evenodd" d="M5 10C5-2 19-2 19 10c4 7 2 10 0 6l-2 3c5 3 0 5-5 3-5 2-10 0-5-3l-2-3c-2 4-4 1 0-6Zm3-3a1 2 0 1 0 2 0 1 2 0 1 0-2 0m6 0a1 2 0 1 0 2 0 1 2 0 1 0-2 0M7 13q5 2 10 0c0 9-10 9-10 0" />
            {:else if icon === 'alipay'}
              <path fill-rule="evenodd" d="M5 1h14q4 0 4 4v11l-8-2q2-3 2-5h-5V7h7V6h-7V3H9v3H3v1h6v2H4v1h10l-1 3C1 8-1 20 7 20q4 0 7-4l9 4q0 3-4 3H5q-4 0-4-4V5q0-4 4-4m7 14c-5 8-13-3-4-2Z" />
            {:else if icon === 'microsoft'}
              <path d="M2 2h9v9H2zm11 0h9v9h-9zM2 13h9v9H2zm11 0h9v9h-9z" />
            {:else if icon === 'google'}
              <path d="M22 10H12v4h6a6.5 6.5 0 1 1-2-7l3-3a10.5 10.5 0 1 0 3 6Z" />
            {:else if icon === 'github'}
              <path d="M9 23a11.3 11.3 0 1 1 6 0v-3q0-2-1-2.5 6-.5 6-6 0-2-1.6-3.5.6-2 0-4-2 0-4 1.5-2.4-.6-4.8 0Q7.6 4 5.6 4q-.6 2 0 4Q4 9.5 4 11.5q0 5.5 6 6L9 19q-2 1-3-.5t-2-1q1 0 2 2t3 1Z" />
            {:else if icon === 'oidc'}
              <path d="M13 1v20l-3 2C-3 21-2 10 9 8v3C2 13 3 18 10 20V3Zm1 7 5 1 3-2v7l-7-1 2-2-3-.5Z" />
            {:else}
              <path fill="none" stroke="currentColor" stroke-width="2" d="M12 2 3 6v6q0 6 9 10 9-4 9-10V6Z" />
            {/if}
          </svg>
        {/if}
      </span>
      <span class="min-w-0 wrap-anywhere">{provider.label}
        {#if provider.hint}<span class="block text-xs font-normal text-muted-foreground">{provider.hint}</span>{/if}
      </span>
    </Button>
  {/each}
</div>
