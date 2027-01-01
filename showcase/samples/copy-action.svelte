<script lang="ts">
import CopyAction from '@dawnroof/ui/components/copy-action'

const text = 'lin@example.org'
</script>

<div class="mx-auto flex flex-wrap items-center gap-3 rounded-lg bg-muted/60 px-3 py-2">
  <code class="text-sm">{text}</code>
  <CopyAction {text} copyLabel="复制" copiedLabel="已复制" copyErrorLabel="复制失败" />
</div>
