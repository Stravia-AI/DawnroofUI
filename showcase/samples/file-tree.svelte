<script lang="ts">
import { FileTree } from '@dawnroof/ui'
import Pin from '@lucide/svelte/icons/pin'
import PinOff from '@lucide/svelte/icons/pin-off'

let selected = $state('docs/guide/start.md')
let pinned = $state(['README.md'])
const files = [
  { path: 'README.md', badge: '说明', badgeTone: 'accent' },
  { path: 'docs/guide/start.md', dirty: true },
  { path: 'docs/guide/keyboard-shortcuts-and-navigation.md' },
  { path: 'docs/notes.txt', readonly: true },
  { path: 'src/index.ts' },
  { path: 'src/config.json', badge: '草稿', badgeTone: 'warning', dirty: true },
  { path: 'tools/build.sh' },
  { path: 'tools/check.py' },
  { path: 'LICENSE', readonly: true },
] as const
let items = $derived(files.map(file => ({ ...file, pinned: pinned.includes(file.path) })))
</script>

<div class="w-full max-w-72 rounded-lg border bg-card p-3">
  <FileTree {items} bind:selected>
    {#snippet header()}<strong>文件</strong>{/snippet}
    {#snippet actions(item)}
      <button
        type="button"
        class="rounded p-1 hover:bg-muted"
        aria-label={item.pinned ? '取消置顶' : '置顶'}
        onclick={() => (pinned = item.pinned ? pinned.filter(path => path !== item.path) : [...pinned, item.path])}
      >
        {#if item.pinned}<PinOff size={14} />{:else}<Pin size={14} />{/if}
      </button>
    {/snippet}
    {#snippet footer()}
      <p class="truncate border-t pt-2 text-xs text-muted-foreground" title={selected}>{selected}</p>
    {/snippet}
  </FileTree>
</div>
