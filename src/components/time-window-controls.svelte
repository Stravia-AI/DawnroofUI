<script lang="ts">
import type { Snippet } from 'svelte'
import CalendarRangeIcon from '@lucide/svelte/icons/calendar-range'

import { localDateTime } from '../utils/local-date-time.js'
import { Button } from '../ui/button/index.js'
import * as ButtonGroup from '../ui/button-group/index.js'
import * as Select from '../ui/select/index.js'

interface PresetOption {
  value: string
  label: string
}

interface Props {
  /** 预设选项；label 同时作为下拉项文本。 */
  presets: readonly PresetOption[]
  /** 当前预设值；空串表示自定义范围。 */
  value: string
  selectedLabel: string
  startMs: number
  endMs: number
  live: boolean
  labels?: { select?: string; range?: string; older?: string; newer?: string; live?: string }
  formatTime?: (ms: number) => string
  olderDisabled?: boolean
  newerDisabled?: boolean
  /** 全屏时下拉内容需要挂到工作区节点内。 */
  portalTarget?: HTMLElement
  onpreset: (value: string) => unknown
  onolder: () => unknown
  onnewer: () => unknown
  onrange: () => unknown
  /** 调用方自带的时间条尾部动作（刷新锚点、全屏等）。 */
  trailing?: Snippet
}

let {
  presets,
  value,
  selectedLabel,
  startMs,
  endMs,
  live,
  labels = {},
  formatTime = (ms) => localDateTime(ms).replace('T', ' '),
  olderDisabled = false,
  newerDisabled = false,
  portalTarget,
  onpreset,
  onolder,
  onnewer,
  onrange,
  trailing,
}: Props = $props()
</script>

<div class="window-controls">
  <Select.Root type="single" {value} onValueChange={(next: string) => onpreset(next)}>
    <Select.Trigger aria-label={labels.select ?? 'Time window'} class="w-40 min-w-0">
      <span class="truncate">{selectedLabel}</span>
    </Select.Trigger>
    <Select.Content portalProps={{ to: portalTarget }}>
      <Select.Group>
        {#each presets as preset (preset.value)}
          <Select.Item value={preset.value} label={preset.label}>
            {preset.label}
          </Select.Item>
        {/each}
      </Select.Group>
    </Select.Content>
  </Select.Root>
  <ButtonGroup.Root aria-label={labels.select ?? 'Time window'} class="window-commands min-w-0 max-w-full items-center">
    <Button variant="ghost" size="sm" disabled={olderDisabled} aria-label={labels.older ?? 'Previous'} onclick={() => onolder()}>
      {labels.older ?? 'Previous'}
    </Button>
    <Button variant="ghost" size="sm" class="range-picker" aria-label={labels.range ?? 'Choose time range'} onclick={() => onrange()}>
      <CalendarRangeIcon data-icon="inline-start" />
      <span class="range-label">
        {formatTime(startMs)} — {live ? (labels.live ?? 'Live') : formatTime(endMs)}
      </span>
    </Button>
    <Button variant="ghost" size="sm" disabled={newerDisabled} aria-label={labels.newer ?? 'Next'} onclick={() => onnewer()}>
      {labels.newer ?? 'Next'}
    </Button>
  </ButtonGroup.Root>
  {#if trailing}{@render trailing()}{/if}
</div>

<style>
.window-controls {
  display: flex;
  max-width: 100%;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.3rem;
}
.window-controls :global(.range-picker) {
  height: auto;
  min-width: 0;
  flex-shrink: 1;
}
.range-label {
  font-variant-numeric: tabular-nums;
  font-family: var(--font-technical);
  font-size: 0.75rem;
  white-space: normal;
  overflow-wrap: anywhere;
}
@container route-page (width < 48rem) {
  .window-controls {
    justify-content: space-between;
  }
  .window-controls :global(.window-commands) {
    display: contents;
  }
  .window-controls :global(.range-picker) {
    order: 1;
    width: 100%;
  }
}
@container route-page (width < 34rem) {
  .window-controls :global([data-slot='select-trigger']) {
    flex: 1 1 0;
  }
  .window-controls :global([data-slot='button']) {
    padding-inline: 0.375rem;
    min-height: 2rem;
  }
  .range-label {
    text-wrap: balance;
  }
}
</style>
