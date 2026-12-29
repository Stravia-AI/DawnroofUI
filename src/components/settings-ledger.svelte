<script lang="ts">
import type { SettingsLedgerProps } from './settings-types.js'
import { formatMetric, metricStatus } from '../utils/metrics.js'

let { summary, summaryAriaLabel = '配置摘要', summarySlot, children }: SettingsLedgerProps = $props()
</script>

<div class="ledger" data-slot="settings-ledger">
  {#if summarySlot || summary?.length}
    <section class="dawnroof-ledger-surface mb-3" aria-label={summaryAriaLabel}>
      {#if summarySlot}
        {@render summarySlot()}
      {:else if summary}
        <dl class="summary">
          {#each summary as item, i (item.id ?? i)}
            <div class="min-w-0 wrap-anywhere">
              <dt class="text-xs text-muted-foreground">{item.label}</dt>
              <dd class="mt-1 text-sm font-medium tabular-nums" class:font-mono={item.mono}
                class:text-success={item.tone === 'success'} class:text-warning={item.tone === 'warning'} class:text-destructive={item.tone === 'error'}>
                {#if item.tone && item.tone !== 'default'}
                  <span aria-hidden="true">{metricStatus[item.tone][0]}</span>
                  <span class="sr-only">{item.toneLabel ?? metricStatus[item.tone][1]}</span>
                {/if}
                {#if item.href}<a class="hover:underline" href={item.href}>{formatMetric(item.value)}</a>{:else}{formatMetric(item.value)}{/if}
              </dd>
            </div>
          {/each}
        </dl>
      {/if}
    </section>
  {/if}
  <div class="tiles items-stretch">{@render children()}</div>
</div>

<style>
.ledger { container: settings-ledger / inline-size; }
.summary, .tiles { display: grid; gap: .75rem; grid-template-columns: minmax(0, 1fr); }
.summary { grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr)); }
@container settings-ledger (min-width: 44rem) {
  .tiles { grid-template-columns: repeat(12, minmax(0, 1fr)); }
}
</style>
