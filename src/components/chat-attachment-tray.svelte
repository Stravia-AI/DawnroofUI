<script lang="ts">
import type { ChatAttachment } from '../internal/chat.js'
import type { Snippet } from 'svelte'
import File from '@lucide/svelte/icons/file'
import Image from '@lucide/svelte/icons/image'
import At from '@lucide/svelte/icons/at-sign'
import X from '@lucide/svelte/icons/x'
import { Button } from '../ui/button/index.js'

const icons = { file: File, image: Image, context: At }
let { items, item, onretry, onremove }: {
  items: readonly ChatAttachment[]
  item?: Snippet<[ChatAttachment]>
  onretry?: (id: string) => void
  onremove?: (id: string) => void
} = $props()
</script>

{#if items.length}
  <ul data-slot="chat-attachment-tray" aria-label="附件" class="flex flex-wrap gap-1.5">
    {#each items as file (file.id)}
      {@const Icon = icons[file.kind]}
      <li class="flex max-w-full items-center gap-1.5 rounded-full border border-border bg-muted/50 px-2 py-1 text-xs">
        {#if item}{@render item(file)}{:else}
          <Icon class="size-3.5 shrink-0 text-brand" /><span class="max-w-44 truncate" title={file.name}>{file.name}</span>
        {/if}
        {#if file.status === 'uploading'}<span class="shrink-0 text-muted-foreground">上传中</span>
        {:else if file.status === 'failed'}
          <span class="shrink-0 text-destructive">上传失败</span>
          {#if onretry}<Button variant="ghost" size="xs" onclick={() => onretry(file.id)}>重试</Button>{/if}
        {/if}
        {#if onremove}<Button variant="ghost" size="icon-xs" class="size-5" aria-label={`移除 ${file.name}`} onclick={() => onremove(file.id)}><X /></Button>{/if}
      </li>
    {/each}
  </ul>
{/if}
