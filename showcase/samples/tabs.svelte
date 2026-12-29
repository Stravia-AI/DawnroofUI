<script lang="ts">
import * as Tabs from '@dawnroof/ui/ui/tabs'
</script>

<Tabs.Root value="overview">
  <Tabs.List><Tabs.Trigger value="overview">总览</Tabs.Trigger><Tabs.Trigger value="logs">日志</Tabs.Trigger></Tabs.List>
  <Tabs.Content value="overview">全部节点在线</Tabs.Content>
  <Tabs.Content value="logs">最近没有告警</Tabs.Content>
</Tabs.Root>
