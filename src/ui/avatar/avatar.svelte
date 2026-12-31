<script lang="ts">
import type { Snippet } from 'svelte'
import { isLocalImageSrc } from '../../internal/brand-src.js'

interface Props {
  name: string
  src?: string
  size?: 'sm' | 'md' | 'lg'
  status?: Snippet
}

let { name, src, size = 'md', status }: Props = $props()
const sizes = { sm: 'size-7 text-xs', md: 'size-10 text-sm', lg: 'size-14 text-lg' }
const initials = $derived(name.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join('').toUpperCase())
let image = $derived(isLocalImageSrc(src) ? src : undefined)
</script>

<span data-slot="avatar" class="relative inline-flex shrink-0 {sizes[size]}">
  <span role="img" aria-label={name} class="grid size-full place-items-center overflow-hidden rounded-full bg-brand-soft font-medium text-brand">
    {#if image}
      {#key image}<img class="size-full min-h-0 min-w-0 object-cover" src={image} alt="" onerror={() => image = undefined} />{/key}
    {:else}
      {initials}
    {/if}
  </span>
  {#if status}<span class="absolute right-0 bottom-0 rounded-full ring-2 ring-card">{@render status()}</span>{/if}
</span>
