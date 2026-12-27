<script lang="ts" generics="T">
  import type { Snippet } from 'svelte';
  import * as Table from '../ui/table/index.js';
  import * as Empty from '../ui/empty/index.js';

  let { emptyLabel = 'No results', label, items, key, header, row, compact, selected }: {
    emptyLabel?: string;
    label: string;
    items: readonly T[];
    key: (item: T) => string;
    header: Snippet;
    row: Snippet<[T]>;
    selected?: string;
    compact?: Snippet<[T]>;
  } = $props();
</script>

{#if !items.length}
  <Empty.Root><Empty.Description>{emptyLabel}</Empty.Description></Empty.Root>
{:else}
  <div class="@container min-w-0">
    <div class={compact ? 'hidden @2xl:block' : undefined}>
      <Table.Root aria-label={label}>
        <Table.Header><Table.Row>{@render header()}</Table.Row></Table.Header>
        <Table.Body>
          {#each items as item, index (key(item))}
            <Table.Row
              data-data-table-row-index={index}
              data-state={selected === key(item) ? 'selected' : undefined}
              aria-selected={selected === key(item) ? true : undefined}>
              {@render row(item)}
            </Table.Row>
          {/each}
        </Table.Body>
      </Table.Root>
    </div>
    {#if compact}
      <ul aria-label={label} class="divide-y @2xl:hidden">
        {#each items as item (key(item))}
          <li class="py-3 data-[state=selected]:bg-brand-selected" data-state={selected === key(item) ? 'selected' : undefined}>
            {@render compact(item)}
          </li>
        {/each}
      </ul>
    {/if}
  </div>
{/if}
