<script lang="ts">
import type { Snippet } from 'svelte'
import * as Sheet from '../ui/sheet/index.js'
import { resolveShellContext } from '../utils/shell-context.js'
import MobileAppBar from './mobile-app-bar.svelte'

let {
  embedded, portalTarget, title, subtitle, header, statusBanners, children, bottomNav, busy = false,
  sheet, sheetOpen = $bindable(false), sheetTitle = '控制', sheetHeight = 'auto', closeLabel = '关闭',
}: {
  embedded?: boolean
  portalTarget?: HTMLElement | null
  title?: string
  subtitle?: string
  header?: Snippet
  statusBanners?: Snippet
  children: Snippet
  bottomNav?: Snippet
  busy?: boolean
  sheet?: Snippet
  sheetOpen?: boolean
  sheetTitle?: string
  sheetHeight?: string
  closeLabel?: string
} = $props()
const shell = resolveShellContext(() => embedded, () => portalTarget)
const external = $derived(shell.embedded && !!shell.scrollRoot)
</script>

<div class={['mobile-shell flex min-w-0 flex-col bg-background tabular-nums',
  external ? 'min-h-full' : shell.embedded ? 'h-full min-h-0' : 'h-dvh min-h-0']}>
  {#if header}{@render header()}{:else if title}<MobileAppBar {title} {subtitle} />{/if}
  {@render statusBanners?.()}
  <svelte:element this={shell.ownsMain ? 'main' : 'div'} inert={busy}
    class={['shell-content', external ? 'flex-[1_0_auto]' : 'min-h-0 flex-1 shell-main dawnroof-scroll overflow-auto']}>
    {@render children()}
  </svelte:element>
  {@render bottomNav?.()}
</div>

{#if sheet}
  <Sheet.Root bind:open={sheetOpen}>
    <Sheet.Content side="bottom" to={shell.portalTarget} scoped={shell.scopeOverlays} {closeLabel} style="height: {sheetHeight}"
      class="rounded-t-2xl [&_[data-slot=sheet-close]]:size-11 [&_[data-slot=sheet-close]]:top-3.5">
      <div aria-hidden="true" class="mx-auto mt-2.5 h-1 w-9 shrink-0 rounded-full bg-border/90"></div>
      <Sheet.Title class="flex min-h-11 shrink-0 items-center px-5 pe-14! text-[17px] font-semibold tracking-tight">{sheetTitle}</Sheet.Title>
      <div class="dawnroof-scroll min-h-0 overflow-auto px-5 pt-2"
        style:padding-bottom={shell.embedded ? '1.5rem' : 'calc(1.5rem + env(safe-area-inset-bottom))'}>
        {@render sheet()}
      </div>
    </Sheet.Content>
  </Sheet.Root>
{/if}

<style>
.shell-content { container: shell-content / inline-size; }
</style>
