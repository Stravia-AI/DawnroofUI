<script lang="ts">
import * as Sidebar from '@dawnroof/ui/ui/sidebar'
import { MediaQuery } from 'svelte/reactivity'
let current = $state('运行总览')
const mobile = new MediaQuery('(width < 48rem)')
</script>

<Sidebar.Provider isMobile={mobile.current}>
  <Sidebar.Root title="工作区" closeLabel="关闭">
    <Sidebar.Header class="p-4 font-semibold">檐影</Sidebar.Header>
    <Sidebar.Content>
      <Sidebar.Group>
        <Sidebar.Menu>
          {#each ['运行总览', '事件日志'] as title}
            <Sidebar.MenuItem>
              <Sidebar.MenuButton isActive={current === title} onclick={() => current = title}>
                {title}
              </Sidebar.MenuButton>
            </Sidebar.MenuItem>
          {/each}
        </Sidebar.Menu>
      </Sidebar.Group>
    </Sidebar.Content>
  </Sidebar.Root>
  <Sidebar.Inset class="p-4">
    <div class="flex items-center gap-3"><Sidebar.Trigger label="切换侧栏" />{current}</div>
  </Sidebar.Inset>
</Sidebar.Provider>
