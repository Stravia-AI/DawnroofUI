<script lang="ts">
import AppShell from '../src/components/app-shell.svelte'
import ShellEmbedHost from '../src/components/shell-embed-host.svelte'
import TopNavShell from '../src/components/top-nav-shell.svelte'
import ExplorerShell from '../src/components/explorer-shell.svelte'
import MobileShell from '../src/components/mobile-shell.svelte'
import BottomNav from '../src/components/bottom-nav.svelte'
import RoutePage from '../src/components/route-page.svelte'
import * as Sidebar from '../src/ui/sidebar/index.js'
import Probe from './shell-probe.svelte'
import type { ShellEmbedNav } from '../src/utils/shell-context.js'

let { host, embedded, embeddedNav, sample }: {
  host?: boolean
  embedded?: boolean
  embeddedNav?: ShellEmbedNav
  sample?: 'family' | 'containers' | 'context'
} = $props()
</script>

{#snippet content()}
  {#if sample === 'context'}
    <Probe />
  {:else if sample === 'containers'}
    <RoutePage variant="standalone" />
    <Sidebar.Provider isMobile={false}><Sidebar.Inset /></Sidebar.Provider>
  {:else if sample === 'family'}
    <TopNavShell busy {embedded}>
      {#snippet brand()}顶栏品牌{/snippet}
      <Probe />
    </TopNavShell>
    <ExplorerShell busy {embedded}><Probe /></ExplorerShell>
    <MobileShell title="家庭设备" busy {embedded}>
      {#snippet bottomNav()}<BottomNav current="home" items={[{ id: 'home', label: '首页' }]} />{/snippet}
      <Probe />
    </MobileShell>
  {:else}
    <AppShell {embedded} {embeddedNav} busy>
      {#snippet sidebar(compact)}{compact ? '图标轨' : '展开导航'}{/snippet}
      {#snippet brand()}主品牌{/snippet}
      {#snippet statusBanners()}全局告警{/snippet}
      <Probe />
    </AppShell>
  {/if}
{/snippet}

{#if host}<ShellEmbedHost>{@render content()}</ShellEmbedHost>{:else}{@render content()}{/if}
