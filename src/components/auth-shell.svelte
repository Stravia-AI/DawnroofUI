<script lang="ts">
import type { Snippet } from 'svelte'
import RequestFailure from './request-failure.svelte'

interface Props {
  variant?: 'quiet' | 'slit' | 'pass'
  stage?: 'signin' | 'recover' | 'verify' | 'setup' | 'done'
  title?: string
  description?: string
  cooldownSeconds?: number
  cooldownLabel?: (seconds: number) => string
  error?: string
  brand?: Snippet
  headerMeta?: Snippet
  footer?: Snippet
  children?: Snippet
}

let {
  variant = 'quiet', stage = 'signin', title = '', description = '', error,
  cooldownSeconds = 0, cooldownLabel = seconds => `Try again in ${seconds}s`,
  brand, headerMeta, footer, children,
}: Props = $props()
let duration = $state(0)
const cooling = $derived(Number.isFinite(cooldownSeconds) && cooldownSeconds > 0)
$effect(() => { duration = cooling ? Math.max(duration, cooldownSeconds) : 0 })
</script>

{#snippet content()}
  {#if title || description}
    <div class="space-y-2">
      {#if title}<h1 class="{variant === 'pass' ? 'text-2xl' : 'text-3xl'} font-semibold tracking-tight">{title}</h1>{/if}
      {#if description}<p class="text-sm leading-6 text-muted-foreground">{description}</p>{/if}
    </div>
  {/if}
  {@render children?.()}
  {#if cooling}
    <div role="timer" class="space-y-2 text-sm text-muted-foreground tabular-nums">
      <progress class="block h-0.5 w-full" max={Math.max(duration, cooldownSeconds)} value={cooldownSeconds}></progress>
      {cooldownLabel(cooldownSeconds)}
    </div>
  {:else if error}
    <RequestFailure message={error} />
  {/if}
{/snippet}

<div class="relative isolate flex min-h-dvh flex-col bg-background {variant === 'pass' ? 'px-2' : 'px-6'} py-6 text-foreground wrap-anywhere sm:px-10"
  data-variant={variant} data-stage={stage}>
  {#if variant === 'pass'}
    {#if headerMeta}
      <div class="flex flex-wrap items-center justify-end gap-3 px-2 pb-4 text-sm">{@render headerMeta()}</div>
    {/if}
    <div class="m-auto w-full max-w-[27rem]">
      <div class="pass-frame relative p-3 sm:p-4">
        <span aria-hidden="true" class="mark top-0 left-0"></span>
        <span aria-hidden="true" class="mark top-0 right-0"></span>
        <span aria-hidden="true" class="mark bottom-0 left-0"></span>
        <span aria-hidden="true" class="mark right-0 bottom-0"></span>
        <div class="pass-card rounded-xl border border-border bg-card shadow-card">
          {#if brand}
            <div class="px-4 py-4 sm:px-6">{@render brand()}</div>
            <div class="seam relative border-b border-dashed border-border" aria-hidden="true"></div>
          {/if}
          <div class="grid grid-cols-1 gap-5 px-4 py-6 sm:px-6">{@render content()}</div>
        </div>
      </div>
      {#if footer}<div class="mt-2 text-center text-xs text-muted-foreground">{@render footer()}</div>{/if}
    </div>
  {:else}
    <div class="sky" aria-hidden="true"><div class="beam"></div></div>
    {#if brand || headerMeta}
      <div class="flex flex-wrap items-center justify-between gap-3 text-sm">
        <div>{@render brand?.()}</div>
        {@render headerMeta?.()}
      </div>
    {/if}
    <div class="mx-auto my-auto grid w-full max-w-96 gap-6 py-10">{@render content()}</div>
    {#if footer}<div class="text-center text-xs text-muted-foreground">{@render footer()}</div>{/if}
  {/if}
</div>

<style>
[data-variant='pass'] {
  background-image:
    radial-gradient(color-mix(in srgb, var(--foreground) 5.5%, transparent) 1px, transparent 1px),
    radial-gradient(ellipse at top, var(--brand-selected), transparent 60%);
  background-size: 20px 20px, auto;
}
.mark {
  position: absolute;
  width: 13px;
  height: 13px;
  background:
    linear-gradient(var(--border) 0 0) center / 100% 1px no-repeat,
    linear-gradient(var(--border) 0 0) center / 1px 100% no-repeat;
}
.seam::before, .seam::after {
  content: '';
  position: absolute;
  top: -7px;
  width: 8px;
  height: 15px;
  background: var(--background);
  border: 1px solid var(--border);
}
.seam::before { left: -1px; border-left: none; border-radius: 0 8px 8px 0; }
.seam::after { right: -1px; border-right: none; border-radius: 8px 0 0 8px; }
.pass-card :global(.stub) { box-shadow: none; }
.sky {
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
  background: radial-gradient(ellipse at 48% 0%, var(--brand-selected), transparent 68%);
}
[data-variant='quiet'] .beam { display: none; }
[data-variant='slit'] .sky::before {
  content: '';
  position: absolute;
  inset: 0;
  clip-path: polygon(0 0, 40% 0, 14% 56%, 0 40%);
  background: linear-gradient(155deg, var(--brand-soft), transparent 49%);
}
.beam {
  position: absolute;
  inset: -1% 18%;
  transform-origin: 50% 42%;
  transform: skewX(-10deg) scaleX(.9);
  clip-path: polygon(19% 0, 78% 0, 100% 100%, 0 100%);
  background: linear-gradient(166deg, color-mix(in srgb, var(--brand) 12%, var(--card)), transparent 82%);
}
.beam::before {
  content: '';
  position: absolute;
  inset: 0;
  clip-path: polygon(32% 0, 70% 0, 84% 100%, 17% 100%);
  background: linear-gradient(160deg, var(--card), transparent 78%);
}
[data-stage='recover'] .beam { transform: skewX(-16deg) scaleX(.74); }
[data-stage='verify'] .beam { transform: skewX(-5deg) scaleX(.58); }
[data-stage='setup'] .beam { transform: skewX(5deg) scaleX(1.12); }
[data-stage='done'] .beam { transform: skewX(0deg) scaleX(2); }
@media (prefers-reduced-motion: no-preference) {
  .beam { transition: transform 900ms cubic-bezier(.2,.7,.2,1); }
}
progress { appearance: none; background: var(--border); color: var(--brand-mid); }
progress::-webkit-progress-bar { background: var(--border); }
progress::-webkit-progress-value { background: var(--brand-mid); }
progress::-moz-progress-bar { background: var(--brand-mid); }
</style>
