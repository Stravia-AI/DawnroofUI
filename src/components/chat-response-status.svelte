<script lang="ts">
import type { Snippet } from 'svelte'
import { Button } from '../ui/button/index.js'
import { elapsedLabel } from '../internal/chat.js'

const defaults = { thinking: '正在思考', calling: '正在调用工具', streaming: '正在生成', done: '已完成', aborted: '已停止', error: '生成失败' }
let { state, elapsedMs, labels, onretry, actions }: {
  state: keyof typeof defaults
  elapsedMs?: number
  labels?: Partial<typeof defaults>
  onretry?: () => void
  actions?: Snippet
} = $props()
</script>

<div data-slot="chat-response-status" class="flex items-center gap-2 text-xs text-muted-foreground">
  {#if ['thinking', 'calling', 'streaming'].includes(state)}<span class="size-1.5 rounded-full bg-brand motion-safe:animate-pulse"></span>{/if}
  <span role="status" class={state === 'error' ? 'text-destructive' : undefined}>{labels?.[state] ?? defaults[state]}</span>
  {#if elapsedMs != null}<span class="tabular-nums">{elapsedLabel(elapsedMs)}</span>{/if}
  {#if onretry && (state === 'error' || state === 'aborted')}
    <Button variant="ghost" size="xs" onclick={onretry}>重试</Button>
  {/if}
  {@render actions?.()}
</div>
