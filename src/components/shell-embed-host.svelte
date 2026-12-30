<script lang="ts">
import type { Snippet } from 'svelte'
import { setShellContext } from '../utils/shell-context.js'

let {
  portalTarget, scrollRoot, scopeOverlays = false, ownsMain = false, ownsShortcuts = false,
  class: className, children,
}: {
  portalTarget?: HTMLElement | null
  scrollRoot?: HTMLElement | null
  /** 外部滚动时不能用长文档定位抽屉，需另传定位容器，否则保留视口级弹层。 */
  scopeOverlays?: boolean
  ownsMain?: boolean
  ownsShortcuts?: boolean
  class?: string
  children: Snippet
} = $props()

let host = $state<HTMLDivElement>()
setShellContext({
  embedded: true, host: 'embedded',
  get ownsMain() { return ownsMain },
  get ownsShortcuts() { return ownsShortcuts },
  get scopeOverlays() { return scopeOverlays },
  get portalTarget() { return portalTarget === undefined && scopeOverlays && !scrollRoot ? host : portalTarget },
  get scrollRoot() { return scrollRoot },
})
</script>

<div bind:this={host} style:--shell-sticky-offset={scrollRoot ? undefined : '0px'} class={['shell-embed-host relative w-full min-w-0', scrollRoot ? 'min-h-full' : 'h-full min-h-0',
  scopeOverlays && !scrollRoot && portalTarget === undefined && 'isolate overflow-clip', className]}>
  {@render children()}
</div>

<style>
.shell-embed-host {
  --shell-gutter: .5rem;
  --sidebar-width: 16rem;
  --sidebar-width-icon: 3rem;
  --shell-titlebar-height: 2.5rem;
  --sticky-tabs-height: 0px;
  --content-max-width: none;
}
</style>
