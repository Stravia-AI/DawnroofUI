<script lang="ts">
import { AppShell } from '@dawnroof/ui'
</script>

<AppShell>
  {#snippet sidebar(compact)}{compact ? '檐' : '檐影工作台'}{/snippet}
  {#snippet headerLeading()}工作空间{/snippet}
  <h1 class="text-xl">项目列表</h1>
</AppShell>
