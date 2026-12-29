<script lang="ts">
import * as Sidebar from '@dawnroof/ui/ui/sidebar'
import { MediaQuery } from 'svelte/reactivity'
const mobile = new MediaQuery('(width < 48rem)')
</script>

<Sidebar.Provider isMobile={mobile.current}>
  <Sidebar.Root title="工作区">
    <Sidebar.Header>檐影</Sidebar.Header>
    <Sidebar.Content>运行总览</Sidebar.Content>
  </Sidebar.Root>
  <Sidebar.Inset><Sidebar.Trigger aria-label="切换侧栏" /></Sidebar.Inset>
</Sidebar.Provider>
