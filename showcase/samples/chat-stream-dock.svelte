<script lang="ts">
import { ChatStreamDock, ChatMessage, ChatResponseStatus, ChatActivityDisclosure, ChatComposer, ChatAttachmentTray } from '@dawnroof/ui'
import { copyText } from '@dawnroof/ui/utils/clipboard'
import { RichMarkdown } from '@dawnroof/ui/rich-markdown'
import { Button } from '@dawnroof/ui/ui/button'
import * as Select from '@dawnroof/ui/ui/select'
import Copy from '@lucide/svelte/icons/copy'
import Pencil from '@lucide/svelte/icons/pencil'
import Plus from '@lucide/svelte/icons/plus'

const params = new URLSearchParams(location.search)
const short = params.get('conversation') === 'short'
const variant = params.get('variant') === 'bordered' ? 'bordered' : undefined
const report = `本周平均延迟下降了 **12%** [1]。建议先检查入口队列，再对比下游耗时。

\`\`\`mermaid
flowchart LR
A[接收请求] --> B{命中缓存}
B -->|是| D[返回结果]
B -->|否| C[查询服务]
C -.-> D
\`\`\`

$$T = \\frac{1}{n}\\sum_{i=1}^n t_i$$

\`\`\`ts
const average = (ms: number[]) => ms.reduce((a, b) => a + b, 0) / ms.length
\`\`\``
const turns = short ? [
  { question: '这周的请求比上周快吗？', answer: '快了 **12%**。平均耗时从 100 毫秒降到了 88 毫秒。', time: '14:20', usage: 43 },
  { question: '帮我写一句发给同事。', answer: '本周请求平均快了 12%，主要是入口排队时间缩短了。', time: '14:21', usage: 38 },
] : [{ question: '本周延迟有什么变化？请画出请求路径，并给出平均值的算法。', answer: report, time: '14:20', usage: 145 }]
const sources = [{ id: 1, title: '节点周报', url: new URL('#report', location.href).href }]
let attached = $state(!short)
let model = $state('通用模型')
let draft = $state('')
let ref = $state<HTMLTextAreaElement | null>(null)
let sent = $state<{ text: string; attachment: boolean }[]>([])
let feedback = $state('')
</script>

<main class="mx-auto flex h-dvh max-w-[58rem] flex-col px-4 pt-4 pb-8 md:pt-8 md:pb-10">
  <h1 class="shrink-0 border-b pb-4 text-base font-semibold">{short ? '本周请求耗时' : '节点延迟分析'}</h1>
  <ChatStreamDock>
    {#snippet transcript()}
      <div class="space-y-6 py-6">
        {#each turns as turn (turn.time)}
          <ChatMessage role="user" aria-label="我的消息">
            {turn.question}
            {#snippet meta()}
              <time class="font-technical">2026/12/28 {turn.time}</time>
              <Button variant="ghost" size="icon-sm" aria-label="编辑消息" onclick={() => { draft = turn.question; ref?.focus() }}><Pencil class="size-3.5" /></Button>
            {/snippet}
          </ChatMessage>
          <ChatMessage role="assistant" aria-label="模型回复">
            {#snippet header()}<ChatResponseStatus state="done" elapsedMs={short ? 2000 : 4000} />{/snippet}
            {#if !short}
              <ChatActivityDisclosure {variant} kind="tool" status="completed" elapsedMs={1500}>
                {#snippet title()}调用工具 <span class="ms-1 text-xs font-normal text-muted-foreground">查询节点周报</span>{/snippet}
                <p>读取本周与上周的节点汇总。</p><p id="report">入口平均 88 ms，上周 100 ms。</p>
              </ChatActivityDisclosure>
            {/if}
            <RichMarkdown {variant} markdown={turn.answer} {sources} />
            {#snippet meta()}
              <Button variant="ghost" size="icon-sm" aria-label="复制回复" onclick={async e => {
                try { await copyText(turn.answer, e.currentTarget); feedback = `${turn.time} 回复已复制` }
                catch { feedback = '复制失败' }
              }}><Copy class="size-3.5" /></Button>
              <span class="font-technical">通用模型</span><time>2026/12/28 {turn.time}</time><span>输出：{turn.usage} Token</span>
            {/snippet}
          </ChatMessage>
        {/each}
        {#each sent as message (message)}
          <ChatMessage role="user">
            {message.text}
            {#if message.attachment}<div class="mt-1 text-xs text-muted-foreground">交接记录.md</div>{/if}
          </ChatMessage>
        {/each}
      </div>
    {/snippet}
    <ChatComposer bind:ref bind:value={draft} placeholder="输入消息…"
      items={[{ id: 'team', trigger: '@', label: '项目组' }, { id: 'summary', trigger: '/', label: '总结' }]}
      onsubmit={text => { sent.push({ text, attachment: attached }); draft = ''; attached = false }}>
      {#snippet attachments()}
        <ChatAttachmentTray items={attached ? [{ id: 'file', kind: 'file', name: '交接记录.md', status: 'ready' }] : []}
          onremove={() => attached = false} />
      {/snippet}
      {#snippet toolbarStart()}
        <Button variant="ghost" size="icon" aria-label="添加示例附件" disabled={attached} onclick={() => attached = true}><Plus /></Button>
      {/snippet}
      {#snippet toolbarEnd()}
        <Select.Root type="single" bind:value={model}>
          <Select.Trigger aria-label="选择模型" class="min-w-32 rounded-full border-0 bg-muted shadow-none">{model}</Select.Trigger>
          <Select.Content>
            {#each ['通用模型', '轻量模型'] as name (name)}<Select.Item value={name} label={name}>{name}</Select.Item>{/each}
          </Select.Content>
        </Select.Root>
      {/snippet}
    </ChatComposer>
  </ChatStreamDock>
  <span class="sr-only" role="status">{feedback}</span>
</main>
