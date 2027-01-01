<script lang="ts">
import * as Dialog from '../ui/dialog/index.js'
import { Button } from '../ui/button/index.js'
import Expand from '@lucide/svelte/icons/maximize-2'
import CopyButton from './copy-button.svelte'
import { renderDiagram } from './diagram.js'

let { code }: { code: string } = $props()
let source = $state(false)
let expanded = $state(false)
const result = $derived(typeof document !== 'undefined' ? renderDiagram(code).catch(() => null) : null)
</script>

{#snippet chart(svg: string)}
  <div role="img" aria-label="图表" class="chart dawnroof-scroll overflow-auto p-3">{@html svg}</div>
{/snippet}
{#snippet plain()}
  <pre class="dawnroof-scroll overflow-auto p-3 font-technical text-xs leading-5"><code>{code}</code></pre>
{/snippet}

{#await result}
  {@render plain()}
{:then svg}
  <div class="flex flex-wrap items-center gap-1 border-b border-border px-2 py-1 text-xs text-muted-foreground">
    <span class="me-auto ps-1 font-technical">Mermaid</span>
    {#if svg}
      <Button size="xs" variant="ghost" aria-pressed={!source} class="aria-pressed:bg-brand-soft aria-pressed:text-brand" onclick={() => source = false}>图表</Button>
      <Button size="xs" variant="ghost" aria-pressed={source} class="aria-pressed:bg-brand-soft aria-pressed:text-brand" onclick={() => source = true}>源码</Button>
      <Dialog.Root bind:open={expanded}>
        <Dialog.Trigger class="inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-muted"><Expand class="size-3" />放大查看</Dialog.Trigger>
        <Dialog.Content class="sm:max-w-5xl motion-reduce:animate-none" closeLabel="关闭">
          <Dialog.Title>图表</Dialog.Title>
          <Dialog.Description class="sr-only">放大查看图表</Dialog.Description>
          {@render chart(svg)}
        </Dialog.Content>
      </Dialog.Root>
    {/if}
    <CopyButton text={code} />
  </div>
  {#if !svg || source}
    {@render plain()}
    {#if !svg && result}<p class="px-3 pb-2 text-xs text-muted-foreground">图表无法显示</p>{/if}
  {:else if !expanded}
    {@render chart(svg)}
  {/if}
{/await}

<style>
  .chart :global(svg) { display: block; width: 100%; height: auto; max-height: 22rem; margin: auto; font: 15px var(--font-sans); }
  :global([data-slot=dialog-content]) .chart :global(svg) { max-height: 75dvh; min-width: 44rem; }
  .chart :global(:is(rect, circle, ellipse, polygon, .node path)) { fill: var(--card); stroke: var(--brand); }
  .chart :global(:is(.node rect, .actor rect, .cluster rect)) { fill: var(--brand-soft); }
  .chart :global(:is(path, line, polyline)) { fill: none; stroke: var(--muted-foreground); stroke-width: 1.4; }
  .chart :global(marker path) { fill: var(--muted-foreground); }
  .chart :global(.node text) { text-anchor: middle; }
  .chart :global(.edgeLabel rect) { fill: var(--card); stroke: none; }
  .chart :global(text) { fill: var(--foreground); }
</style>
