# AI Chat

`@dawnroof/ui` 导出六个对话组件、配套的 `ChatBranchPager` 和 `createStreamingReveal`。根入口不引用富文本适配器。沿用 `@dawnroof/ui/tokens` 与仓库的 Tailwind 源码扫描配置，默认使用 Slate 浅色、舒适间距、用户气泡和悬浮输入。表面、深浅和强调色由宿主在文档根节点设置，不在组件内另存主题。

## 默认样式与组合

默认已切换为 **C+ 无框样式**，无需设置变体。用户气泡最大宽度为 85%，使用 `muted` 背景、8px 圆角和 12px × 16px 内边距。助手正文直接排在页面上，默认正文 13px、行高 1.58、块距 12px。阅读列建议用 `max-w-4xl`（56rem），消息间距由列表控制，例如 `space-y-6`。

- `ChatMessage` 的 `class`、`bubbleClass` 分别作用于 `data-slot="chat-message"` 和 `data-slot="chat-message-bubble"`。`ChatMessage`、`ChatBranchPager` 均可传 `aria-label`。`header` 可放 `ChatResponseStatus`，用 `labels` 和 `actions` 自定义状态文案和操作。`meta`、`actions` 在气泡外，用户消息下方间隔 6px，助手消息下方可放模型、时间、用量与操作。不会自动添加身份或分支。
- `ChatActivityDisclosure` 默认是单行摘要，仅在传入 `children / input / output / error` 时可折叠。它与 `RichMarkdown` 都可传 `variant="bordered"`：前者给活动加框，后者给代码和 Mermaid 加框，默认均为 `plain`。无框代码自动换行，带框代码横向滚动；两者都保留复制和高亮。
- `ChatComposer` 支持 `bind:ref` 获取 `HTMLTextAreaElement | null`，`inputClass` 修改编辑区样式。`attachments` 可直接放 `ChatAttachmentTray`，空列表不占位。`toolbarStart` 和 `toolbarEnd` 分别适合放添加附件按钮和模型选择。`sendDisabled` 只限制发送，仍可编辑；自定义 `sendAction` 需将 `disabled` 传给按钮，点击调用 `send`。它和 Enter 共用校验，流式回复时仍显示停止按钮。
- `ChatStreamDock` 不限制最大高度。内置 `transcript` 时由父级分配高度；宿主已有单滚动区或 `VirtualList` 时省略 `transcript`，由宿主控制吸底与跳转，避免嵌套滚动。

```svelte
<script lang="ts">
import { ChatComposer, ChatMessage, ChatStreamDock } from '@dawnroof/ui'
import { RichMarkdown } from '@dawnroof/ui/rich-markdown'

let draft = $state('')
let ref = $state<HTMLTextAreaElement | null>(null)
let uploading = $state(false)
let messages = $state<string[]>([])
function send(text: string) {
  messages.push(text)
  draft = ''
}
</script>

<div class="h-96">
  <ChatStreamDock>
    {#snippet transcript()}
      <div class="space-y-6">
        {#each messages as text}<ChatMessage role="user">{text}</ChatMessage>{/each}
        <ChatMessage role="assistant"><RichMarkdown markdown="平均值为 $x$。" /></ChatMessage>
      </div>
    {/snippet}
    <ChatComposer bind:ref bind:value={draft} onsubmit={send} sendDisabled={uploading}>
      {#snippet sendAction({ disabled, send })}
        <button type="button" {disabled} onclick={send}>发送</button>
      {/snippet}
    </ChatComposer>
  </ChatStreamDock>
</div>
```

## 与 dawnroof-gpui 的语义约定

共用的是角色、阶段和事件含义，不要求两端使用相同的渲染器。下表是对接约定，不代表桌面端已经实现。

| 接口 | 宿主负责的状态与事件 |
| --- | --- |
| `ChatMessage` / `ChatBranchPager` | `user / assistant / system / tool`，布局 `bubble / document`、密度 `comfortable / compact`。用 `header / children / meta / actions` 组合消息。`index` 从 0 开始，`onchange` 请求切换，`count < 2` 时隐藏。 |
| `ChatActivityDisclosure` | `reasoning / tool` 共用 `bind:open`、`status`、`elapsedMs`。用 `title / meta / children / input / output / error` 放摘要和已脱敏内容，不直接传原始工具日志。 |
| `ChatComposer` | `floating / embedded / hero`。宿主管理 `bind:value`、`onsubmit`、`onstop` 和上传。`items` 接收带 `id / label / trigger / disabled? / insertText?` 的候选；可用 `suggestions({ trigger, query, select })` 自绘 `Command.Item`。组合输入优先，其次候选面板，最后才是 Enter 发送、Shift + Enter 换行和生成中 Esc 停止。 |
| `ChatAttachmentTray` | `items` 以 `id` 标识文件、图片和上下文；`item` 控制预览。`onremove / onretry` 只发事件，不读取文件。 |
| `ChatResponseStatus` | `thinking / calling / streaming` 对应消息 `streaming`，其余为 `done / aborted / error`。`onretry` 请求重试，计时由宿主提供。 |
| `ChatStreamDock` | 有 `transcript` 时需要父容器限高；上滚解锁，内容增高显示新消息。接入外部列表时省略 `transcript`，传入 `pinned / hasNewActivity / onlatest`。`children` 放输入区，`jump` 可替换回底按钮。 |
| `createStreamingReveal` | 每条消息创建一个控制器，`push(delta)` 追加增量，`onupdate` 接收完整可见文本。默认追赶预算 300ms，按字素分段；系统减弱动效或缺少分段能力时直出。结束、中止时 `flush()`，卸载时 `destroy()`（别名 `dispose()`）。 |

## 富文本边界

- 原有 `SafeMarkdown` 无需额外依赖。`inlineText` 只处理链接外的文本，`codeBlock` 替换围栏渲染，默认围栏可用 `codeActions` 添加复制操作。不要把这些插槽收到的字符串作为 HTML 插入。
- `@dawnroof/ui/rich-markdown` 单独导出 `RichMarkdown`、`CitationBadge`、`CitationList`、`renderMath`、`renderDiagram` 和 `highlight`。使用完整子路径的宿主安装 `katex`、`mermaid`、`dompurify`、`shiki` 四个可选 peer；打包器需要解析这些模块，浏览器只在遇到相应内容时加载。服务端保留源码。引用只匹配 `sources` 中的数字 `id`，不抓取网页，地址限显式 HTTP(S)。
- `$…$` 为行内公式，`$$…$$` 从行首开始。KaTeX 使用本地样式和字体，只豁免数学模式的 Unicode 文本检查，禁用自定义宏定义和不可信命令。输出超过 256 KiB 时回退到源码。未闭合的块不执行渲染。`streaming` 期间代码显示纯文本；结束后仅加载已登记的本地语法，超过 32768 字符或不支持的语言保留源码。
- 使用 `mermaid@^11.17.2`。平台锁定的 12.4.1 会引入 `elkjs`，此处保留不依赖它的 11 系列。升级前检查间接许可、节点计数接口及 SVG 结构；Mermaid 内部依赖的 KaTeX 与公式适配器版本不同，不要强制合并。
- Mermaid 仅接受 `flowchart / graph / sequenceDiagram`，上限 8192 字符、120 个节点、120 条边或时序消息。禁止配置、样式、外部资源和交互链接。布局前检查节点数，输出只保留允许的 SVG 元素、属性与本图箭头。调色依赖主题变量，不依赖图中样式表。Mermaid 初始化使用库的全局配置，宿主不要并发改写；渲染失败保留源码。限制规模不等于隔离执行或硬超时。
- 桌面端首期把公式、图表显示为可复制源码，代码用等宽文本，不嵌浏览器。对话请求、分支树、权限和持久化都由宿主负责。
