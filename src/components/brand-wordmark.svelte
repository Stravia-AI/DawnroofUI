<script lang="ts">
import type { Snippet } from 'svelte'
import BrandMark from './brand-mark.svelte'
import wordmarkMarkup from '../../assets/logos/stravia-wordmark.svg?raw'

import { cn } from '../utils/utils.js'

interface Props {
  class?: string
  name?: string
  src?: string
  darkSrc?: string
  alt?: string
  logo?: Snippet
  hideLogo?: boolean
}

let { class: className, name, src, darkSrc, alt, logo, hideLogo }: Props = $props()
</script>

{#if name !== undefined || logo || src !== undefined}
  <span class={cn('inline-flex items-center gap-2', className)}>
    {#if !hideLogo}
      {#if logo}
        {@render logo()}
      {:else}
        <BrandMark class="size-[1.5em]" {src} {darkSrc} alt={alt ?? ''} />
      {/if}
    {/if}
    {#if name}<span class="font-brand">{name}</span>{/if}
  </span>
{:else}
  <span class={cn('inline-flex shrink-0 align-middle', className)} role="img" aria-label={alt ?? 'Stravia'}>
    <!-- Fixed Sora 500 outlines from a checked-in asset; no runtime font or user content. -->
    <!-- eslint-disable-next-line svelte/no-at-html-tags -->
    {@html wordmarkMarkup}
  </span>
{/if}
