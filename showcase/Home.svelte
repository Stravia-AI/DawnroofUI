<script lang="ts">
import { docs, groups } from './docs'
import CodeBlock from './CodeBlock.svelte'
import { Button } from '../src/ui/button'
const setup = `git submodule add <仓库地址> vendor/dawnroof-ui
git submodule update --init --recursive
bun add ./vendor/dawnroof-ui`
const css = `@import '@dawnroof/ui/tokens';
@source '../vendor/dawnroof-ui/src';`
</script>
<article class="mx-auto w-full max-w-5xl space-y-10 pb-8">
  <header class="relative isolate overflow-hidden rounded-xl bg-card px-6 py-9 shadow-card sm:p-10">
    <svg viewBox="0 0 420 240" aria-hidden="true" class="absolute -right-6 top-0 -z-10 h-full text-brand opacity-10 lg:opacity-65" fill="none" stroke="currentColor" stroke-width="0.8">
      {#each Array(26) as _, i}<path d="M{40+i*6} {230-i*5} L{217+i*6} {64-i*3} l190 88 -178 66 Z" />{/each}
    </svg>
    <h1 class="text-3xl font-semibold tracking-tight sm:text-4xl">檐影 <span class="font-normal">Dawnroof UI</span></h1>
    <p class="mt-2 text-lg text-brand">Quiet Architecture</p>
    <p class="mt-5 max-w-95 leading-7 text-muted-foreground">为 Svelte 5 工作台设计的 {docs.length} 个组件。<br />用明度区分层次，把强调色留给当前选择。</p>
    <div class="mt-6 flex gap-2"><Button href="#/examples/overview">查看运行总览</Button><Button href="#/tokens" variant="outline">探索令牌</Button></div>
  </header>
  <section><h2 class="mb-3 text-lg font-semibold">组件索引</h2>
    <div class="grid gap-x-10 sm:grid-cols-2">
      {#each groups as group}
        {@const items = docs.filter(d => d.group === group)}
        <a href={items[0].href} class="flex items-center justify-between border-b py-3 hover:text-brand">{group}<span class="font-mono text-xs text-muted-foreground">{items.length}　↗</span></a>
      {/each}
    </div>
  </section>
  <section class="space-y-4"><h2 class="text-lg font-semibold">接入项目</h2>
    <p>在宿主根目录添加 Git Submodule，并按组件安装所需的 peer 依赖。不要在子模块内单独安装。</p>
    <CodeBlock text={setup} language="Shell" />
    <p>在宿主的 Vite 配置中合并重复依赖，确保组件共享同一套上下文。</p>
    <CodeBlock text={`resolve: { dedupe: ['svelte', 'bits-ui', 'mode-watcher', 'svelte-sonner'] }`} />
    <p>在 src/app.css 中引入令牌与扫描路径。入口已包含 Tailwind v4 和字体。</p>
    <CodeBlock text={css} language="CSS" />
  </section>
</article>
