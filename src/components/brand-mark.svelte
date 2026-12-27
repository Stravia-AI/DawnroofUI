<script lang="ts">
import { onMount, type Snippet } from 'svelte'
import { isSafeBrandSrc } from '../internal/brand-src.js'
import brandMarkup from '../../assets/logos/stravia-logo.svg?raw'

import { cn } from '../utils/utils.js'

interface Props {
  class?: string
  label?: string
  src?: string
  darkSrc?: string
  alt?: string
  svg?: Snippet
  state?: 'static' | 'launch' | 'running' | 'complete'
}

let { class: className, label, state: motionState = 'static', src, darkSrc, alt, svg }: Props = $props()
const accessibleName = $derived(alt ?? label ?? (src === undefined && !svg ? 'Stravia 观策行' : ''))
const darkImage = $derived(isSafeBrandSrc(darkSrc) ? darkSrc : undefined)
let visible = $state(true)

onMount(() => {
  const updateVisibility = () => {
    visible = !document.hidden
  }
  updateVisibility()
  document.addEventListener('visibilitychange', updateVisibility)
  return () => document.removeEventListener('visibilitychange', updateVisibility)
})
</script>

<span
  class={cn('brand-mark inline-block shrink-0 text-foreground', className)}
  data-state={visible ? motionState : 'static'}
  role={accessibleName ? 'img' : undefined}
  aria-hidden={!accessibleName || undefined}
  aria-label={accessibleName || undefined}>
  {#if svg}
    {@render svg()}
  {:else if isSafeBrandSrc(src)}
    <img {src} alt={alt ?? ''} class={['size-full object-contain', darkImage && 'dark:hidden']} />
    {#if darkImage}
      <img src={darkImage} alt={alt ?? ''} class="hidden size-full object-contain dark:block" />
    {/if}
  {:else if src === undefined}
    <!-- The markup is a checked-in, build-time SVG asset, never user or API content. -->
    <!-- eslint-disable-next-line svelte/no-at-html-tags -->
    {@html brandMarkup}
  {/if}
</span>

<style>
.brand-mark :global(svg) {
  display: block;
}
.brand-mark :global([data-unit='lower']) {
  --entry-x: -12px;
  --entry-y: 18px;
  --drift: 3px;
  --delay: 0ms;
}
.brand-mark :global([data-unit='middle']) {
  --entry-x: -16px;
  --entry-y: 16px;
  --drift: 4px;
  --delay: 110ms;
}
.brand-mark :global([data-unit='upper']) {
  --entry-x: -18px;
  --entry-y: 12px;
  --drift: 5px;
  --delay: 220ms;
}
.brand-mark[data-state='launch'] :global(.cadence-motion) {
  animation: cadence-enter 560ms cubic-bezier(0.2, 0, 0, 1) var(--delay) both;
}
.brand-mark[data-state='running'] :global(.cadence-motion) {
  animation: cadence-run 1600ms ease-in-out var(--delay) infinite;
}
.brand-mark[data-state='complete'] :global(.cadence-motion) {
  animation: cadence-settle 440ms cubic-bezier(0.2, 0, 0, 1) both;
}
@keyframes cadence-enter {
  from {
    transform: translate(var(--entry-x), var(--entry-y));
    opacity: 0.28;
  }
  to {
    transform: translate(0, 0);
    opacity: 1;
  }
}
@keyframes cadence-run {
  0%,
  70%,
  100% {
    transform: translate(0, 0);
  }
  35% {
    transform: translate(var(--drift), calc(-1 * var(--drift)));
  }
}
@keyframes cadence-settle {
  from {
    transform: translate(var(--drift), calc(-1 * var(--drift)));
  }
  to {
    transform: translate(0, 0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .brand-mark :global(.cadence-motion) {
    animation: none !important;
    transform: none;
    opacity: 1;
  }
}
</style>
