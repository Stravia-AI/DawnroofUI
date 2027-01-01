<script lang="ts">
import { MarkdownSplitEditor, SafeMarkdown } from '@dawnroof/ui'
let value = $state(`# 节点交接

**上海一站** 已完成维护。

- 核对延迟与丢包率
- 记录切换时间
- 更新值班手册`)
let readOnly = $state(false)
</script>

<label class="mb-3 flex items-center gap-2 text-sm"><input type="checkbox" bind:checked={readOnly} />只读</label>
<MarkdownSplitEditor bind:value {readOnly} height="72dvh">
  {#snippet preview(markdown)}<SafeMarkdown {markdown} />{/snippet}
</MarkdownSplitEditor>
