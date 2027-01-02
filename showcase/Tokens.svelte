<script lang="ts">
import { PALETTES, SURFACES } from '../src'
import { Button } from '../src/ui/button'
let { palette = $bindable(), surface = $bindable(), dark }: { palette: string; surface: string; dark: boolean } = $props()
const levels = ['rail', 'background', 'card', 'popover']
let root: HTMLElement
function refresh() {
  for (const el of root.querySelectorAll<HTMLElement>('[data-token]')) {
    el.textContent = getComputedStyle(el).getPropertyValue(`--${el.dataset.token}`).trim()
  }
}
$effect(() => {
  void [palette, surface, dark]
  const id = requestAnimationFrame(refresh)
  return () => cancelAnimationFrame(id)
})
</script>
<article class="mx-auto w-full max-w-5xl space-y-7 pb-8" bind:this={root}>
  <h1 class="text-2xl font-semibold">设计令牌</h1>
  <section><h2 class="mb-3 font-medium">双表面 · 从侧栏到浮层</h2>
    {#each SURFACES as s}
      <button class="swatch my-3 grid w-full grid-cols-2 items-center gap-2 text-left lg:grid-cols-5" data-surface={s.id} aria-pressed={surface === s.id} onclick={() => surface = s.id}>
        <span class="col-span-2 lg:col-span-1" class:text-brand={surface === s.id}>{s.labelZh} {s.id} {surface === s.id ? '✓' : ''}</span>
        {#each levels as level}
          <span class="level rounded-lg p-3 shadow-card" data-level={level}>--{level}<small class="mt-1 block font-mono text-[10px]" data-token={level}></small></span>
        {/each}
      </button>
    {/each}
  </section>
  <section><h2 class="mb-3 font-medium">强调色 · 点击切换</h2>
    <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {#each PALETTES as p}
        <button data-palette={p.id} aria-pressed={palette === p.id} onclick={() => palette = p.id} class="swatch flex flex-wrap items-center gap-x-3 rounded-lg bg-card p-3 text-left shadow-card hover:text-brand">
          <span class="size-5 rounded-full bg-brand"></span>{p.labelZh} {p.id} {palette === p.id ? '✓' : ''}
          <small class="ml-auto font-mono text-[10px] text-muted-foreground" data-token="brand"></small>
        </button>
      {/each}
    </div>
  </section>
  <div class="toolbar"><Button>主操作 --cta</Button><span class="text-brand">当前选择 --brand</span><span class="text-success">成功 --success</span><span class="text-warning">警告 --warning</span><span class="text-destructive">错误 --destructive</span></div>
  <section><h2 class="mb-3 font-medium">品牌顺序色阶 · 单色圆环从主到次</h2>
    <div class="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
      {#each ['bg-chart-seq-1', 'bg-chart-seq-2', 'bg-chart-seq-3', 'bg-chart-seq-4'] as color, i}
        <span><span class="mb-1 block h-8 rounded-lg {color}"></span>--chart-seq-{i + 1}</span>
      {/each}
    </div>
    <div class="mt-3 h-3 rounded-full bg-linear-to-r/oklch from-chart-seq-low to-chart-seq-high"></div>
    <div class="mt-1 flex justify-between text-xs"><span>--chart-seq-low</span><span>热力图</span><span>--chart-seq-high</span></div>
  </section>
  <div class="grid gap-6 sm:grid-cols-2">
    <section class="rounded-xl bg-card p-5 shadow-card"><h2>卡片 · --elevation-card</h2><p class="mt-2 text-muted-foreground">正文 Dawnroof 0123</p><small data-token="font-sans"></small></section>
    <section class="rounded-xl bg-popover p-5 shadow-popover"><h2>浮层 · --elevation-popover</h2><p class="mt-2 font-(family-name:--font-technical)">--font-technical 0123</p><small data-token="font-technical"></small></section>
  </div>
  <p>深色模式下，阴影内侧的顶光勾勒出浮层上沿。</p>
  <div class="toolbar"><div class="dawnroof-scroll h-20 overflow-auto rounded-lg bg-muted p-2">{#each levels as level}<p class="py-1">滚动查看 · {level}</p>{/each}</div><span class="grid size-11 place-items-center rounded-lg border border-dashed border-brand bg-brand-soft">44</span>粗指针热区 44 × 44 px</div>
</article>
