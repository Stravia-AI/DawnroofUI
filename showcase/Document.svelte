<script lang="ts">
import { docs, type Doc } from './docs'
import CodeBlock from './CodeBlock.svelte'
import { SegmentedControl } from '../src/ui/segmented-control'
import Expand from '@lucide/svelte/icons/expand'
import { Badge } from '../src/ui/badge'

let { doc, dark, palette, surface }: { doc: Doc; dark: boolean; palette: string; surface: string } = $props()
const index = $derived(docs.indexOf(doc))
const previous = $derived(docs.at(index - 1)!)
const next = $derived(docs[(index + 1) % docs.length])
const full = $derived(doc.full)
let frame = $state<HTMLIFrameElement>()
function syncTheme() {
  const root = frame?.contentDocument?.documentElement
  if (!root) return
  root.classList.toggle('dark', dark)
  root.dataset.palette = palette
  root.dataset.surface = surface
}
$effect(syncTheme)
let size = $state('desktop')
const narrow = $derived(size === 'mobile')
const src = $derived(`?sample=${doc.id}&palette=${palette}&surface=${surface}&dark=${Number(dark)}`)
</script>
<article class="mx-auto w-full max-w-5xl space-y-5">
  <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
    <Badge variant="brand">{doc.group}</Badge>
    <div class="flex flex-wrap gap-5"><a href={previous.href} aria-label="上一项：{previous.zh}">← {previous.zh}</a><a href={next.href} aria-label="下一项：{next.zh}">{next.zh} →</a></div>
  </div>
  <header>
    <h1 class="text-2xl font-semibold">{doc.zh} <span class="ml-1 text-xl font-normal text-muted-foreground wrap-anywhere">{doc.name}</span></h1>
    <p class="mt-2 text-muted-foreground">{doc.description}</p>
  </header>
  <CodeBlock text={doc.statement} label="复制导入" />
  <section>
    <div class="mb-3 flex items-center gap-3">
      <h2 class="mr-auto font-medium">实时预览</h2>
      <SegmentedControl ariaLabel="预览宽度" options={[{ value: 'desktop', label: '桌面' }, { value: 'mobile', label: '窄屏 390px' }]} value={size} onValueChange={v => size = v} />
      {#if doc.id === 'chat-stream-dock'}
        <a href="{src}&conversation=short" target="_blank" rel="noopener">短对话</a>
        <a href="{src}&variant=bordered" target="_blank" rel="noopener">带框</a>
      {/if}
      <a href={src} target="_blank" rel="noopener" aria-label="全屏演示" class="p-2"><Expand class="size-4" /></a>
    </div>
    <div class={['stage', doc.id !== 'chat-stream-dock' && 'rounded-xl bg-card shadow-card', narrow && 'narrow']}>
      {#if full || narrow}
        <iframe bind:this={frame} title={doc.zh} src="?sample={doc.id}" onload={syncTheme} class="block w-full" class:h-96={!full} class:h-125={full}></iframe>
      {:else}
        <div class="sample"><doc.View /></div>
      {/if}
    </div>
  </section>
  <section><h2 class="mb-2 font-medium">示例代码</h2><CodeBlock text={doc.code} language="Svelte" /></section>
  <section>
    <h2 class="mb-2 font-medium">Props 速查</h2>
    <div class="overflow-auto"><table class="w-full text-left text-sm">
      <thead class="text-xs text-muted-foreground"><tr>{#each ['名称', '类型', '默认值', '说明'] as col}<th class="py-2 pr-4 font-normal whitespace-nowrap">{col}</th>{/each}</tr></thead>
      <tbody>{#each doc.props as row}<tr class="border-t">{#each row as cell, i}<td class="py-2 pr-3 wrap-anywhere" class:font-mono={i !== 3} class:text-xs={i !== 3}>{cell}</td>{/each}</tr>{/each}</tbody>
    </table></div>
  </section>
</article>
