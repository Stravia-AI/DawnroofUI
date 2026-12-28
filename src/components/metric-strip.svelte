<script lang="ts">
import type { MetricItem } from './layout-types.js'
import type { Snippet } from 'svelte'
import { formatMetric, metricBucket } from '../utils/metrics.js'

let { items, ariaLabel, surface = 'card', loading = false, hasDetail, placeholderCount, renderValue, empty }: {
  items: readonly MetricItem[]
  ariaLabel: string
  surface?: 'card' | 'band'
  loading?: boolean
  hasDetail?: boolean
  placeholderCount?: number
  renderValue?: Snippet<[MetricItem]>
  empty?: Snippet
} = $props()
const status = { success: ['✓', '正常'], warning: ['△', '警告'], error: ['×', '异常'] }
const count = $derived(loading ? placeholderCount ?? (items.length || 4) : items.length)
const details = $derived(hasDetail ?? items.some(item => !!item.detail))
</script>

{#if count}
  <section class="dawnroof-metrics" aria-label={ariaLabel} aria-busy={loading || undefined}>
    <dl class="dawnroof-metric-strip" data-surface={surface} data-count={metricBucket(count)} data-details={details}>
      {#each Array(count) as _, i (`${items[i]?.id ?? ''}:${i}`)}
        {@const item = items[i]}
        <div>
          {#if loading}
            <dt class="h-5 w-20 max-w-full animate-pulse rounded bg-muted"></dt>
            <dd class="h-6 w-24 max-w-full animate-pulse rounded bg-muted"></dd>
            {#if details}<dd class="h-4 w-16 max-w-full animate-pulse rounded bg-muted"></dd>{/if}
          {:else}
            <dt class="min-h-5">{item.label}</dt>
            <dd class="tabular-nums whitespace-nowrap" data-tone={item.tone}>
              {#if item.tone && item.tone !== 'default'}
                <span aria-hidden="true">{status[item.tone][0]}</span>
                <span class="sr-only">{item.toneLabel ?? status[item.tone][1]}</span>
              {/if}
              {#snippet value()}
                {#if renderValue}{@render renderValue(item)}{:else}{formatMetric(item.value)}{/if}
              {/snippet}
              {#if item.href}<a href={item.href} class="hover:underline">{@render value()}</a>{:else}{@render value()}{/if}
            </dd>
            {#if details}<dd>{item.detail ?? ''}</dd>{/if}
          {/if}
        </div>
      {/each}
    </dl>
  </section>
{:else}
  {@render empty?.()}
{/if}
