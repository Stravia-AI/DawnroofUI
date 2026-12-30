<script lang="ts">
import type { Snippet } from 'svelte'
import { setShellContext } from '../utils/shell-context.js'

let {
  portalTarget, scrollRoot, scopeOverlays = false, ownsMain = false, ownsShortcuts = false,
  class: className, children,
}: {
  portalTarget?: HTMLElement | null
  scrollRoot?: HTMLElement | null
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
  get portalTarget() { return portalTarget === undefined && scopeOverlays ? host : portalTarget },
  get scrollRoot() { return scrollRoot },
})
</script>

<div bind:this={host} class={['shell-embed-host relative h-full min-h-0 w-full min-w-0', scopeOverlays && 'isolate overflow-clip', className]}>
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
