<script lang="ts">
import AppShell from '../src/components/app-shell.svelte'
import ShellEmbedHost from '../src/components/shell-embed-host.svelte'
import TopNavShell from '../src/components/top-nav-shell.svelte'
import ExplorerShell from '../src/components/explorer-shell.svelte'
import MobileAppBar from '../src/components/mobile-app-bar.svelte'
import MobileShell from '../src/components/mobile-shell.svelte'
import BottomNav from '../src/components/bottom-nav.svelte'
import RoutePage from '../src/components/route-page.svelte'
import * as Sidebar from '../src/ui/sidebar/index.js'
import Probe from './shell-probe.svelte'
import type { ShellEmbedNav } from '../src/utils/shell-context.js'

let { host, embedded, embeddedNav, sample, ownsMain, ownsShortcuts, scopeOverlays, portalTarget, scrollRoot }: {
  ownsMain?: boolean
  ownsShortcuts?: boolean
  scopeOverlays?: boolean
  portalTarget?: HTMLElement
  scrollRoot?: HTMLElement
  host?: boolean
  embedded?: boolean
  embeddedNav?: ShellEmbedNav
  sample?: 'family' | 'containers' | 'context' | 'primitives'
} = $props()
</script>

{#snippet content()}
  {#if sample === 'context'}
    <Probe />
  {:else if sample === 'primitives'}
    <MobileAppBar subtitle="不提供标题" />
    <BottomNav current="alerts" dotLabel="新通知" items={[
      { id: 'home', label: '首页' }, { id: 'alerts', label: '通知', dot: true, href: '/alerts' },
    ]} />
  {:else if sample === 'containers'}
    <RoutePage variant="canvas" />
    <RoutePage variant="standalone" />
    <Sidebar.Provider isMobile={false}><Sidebar.Inset /></Sidebar.Provider>
  {:else if sample === 'family'}
    <TopNavShell busy {embedded}>
      {#snippet brand()}顶栏品牌{/snippet}
      {#snippet nav()}模块导航{/snippet}
      {#snippet identity()}用户身份{/snippet}
      {#snippet statusBanners()}顶栏通知{/snippet}
      <Probe />
    </TopNavShell>
    <ExplorerShell busy {embedded} keepAlive>
      {#snippet sidebar()}资源目录{/snippet}
      {#snippet inspector()}保活详情{/snippet}
      {#snippet statusBanners()}资源通知{/snippet}
      <Probe />
    </ExplorerShell>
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

{#if host}
  <ShellEmbedHost {ownsMain} {ownsShortcuts} {scopeOverlays} {portalTarget} {scrollRoot}>{@render content()}</ShellEmbedHost>
{:else}
  {@render content()}
{/if}
