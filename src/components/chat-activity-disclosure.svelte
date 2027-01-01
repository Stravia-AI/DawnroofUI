<script lang="ts">
import type { Snippet } from 'svelte'
import Chevron from '@lucide/svelte/icons/chevron-right'
import Brain from '@lucide/svelte/icons/brain'
import Wrench from '@lucide/svelte/icons/wrench'
import * as Collapsible from '../ui/collapsible/index.js'
import { elapsedLabel } from '../internal/chat.js'

const labels = { running: '进行中', completed: '已完成', failed: '失败', cancelled: '已取消', missing: '缺少结果' }
let { kind, status, open = $bindable(false), elapsedMs, title, meta, children, input, output, error }: {
  kind: 'reasoning' | 'tool'
  status: keyof typeof labels
  open?: boolean
  elapsedMs?: number
  title?: Snippet
  meta?: Snippet
  children?: Snippet
  input?: Snippet
  output?: Snippet
  error?: Snippet
} = $props()
</script>

<Collapsible.Root bind:open data-slot="chat-activity" data-status={status} class="my-1 rounded-lg border border-border text-[13px] leading-5">
  <Collapsible.Trigger class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-start hover:bg-muted focus-visible:outline-ring">
    {#if kind === 'tool'}<Wrench class="size-3.5 text-brand" />{:else}<Brain class="size-3.5 text-brand" />{/if}
    <span class="min-w-0 flex-1 font-medium">{#if title}{@render title()}{:else}{kind === 'tool' ? '工具调用' : '思考过程'}{/if}</span>
    {@render meta?.()}
    <span class={['text-xs', status === 'failed' ? 'text-destructive' : status === 'running' ? 'text-brand' : 'text-muted-foreground']}>{labels[status]}</span>
    {#if elapsedMs != null}<span class="text-xs text-muted-foreground tabular-nums">{elapsedLabel(elapsedMs)}</span>{/if}
    <Chevron class={['size-3.5 text-muted-foreground motion-safe:transition-transform', open && 'rotate-90']} />
  </Collapsible.Trigger>
  <Collapsible.Content class="space-y-2 border-t border-border bg-muted/35 px-3 py-2 wrap-anywhere">
    {@render children?.()}
    {#if input}<div><div class="text-xs text-muted-foreground">参数</div>{@render input()}</div>{/if}
    {#if output}<div><div class="text-xs text-muted-foreground">结果</div>{@render output()}</div>{/if}
    {#if error}<div class="text-destructive">{@render error()}</div>{/if}
  </Collapsible.Content>
</Collapsible.Root>
