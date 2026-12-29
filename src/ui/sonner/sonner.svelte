<script lang="ts">
import { Toaster as Sonner, type ToasterProps as SonnerProps } from 'svelte-sonner'
import Loader2Icon from '@lucide/svelte/icons/loader-2'
import CircleCheckIcon from '@lucide/svelte/icons/circle-check'
import OctagonXIcon from '@lucide/svelte/icons/octagon-x'
import InfoIcon from '@lucide/svelte/icons/info'
import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert'

let { theme, position = 'top-center', ...restProps }: SonnerProps = $props()
let appearance = $state<'light' | 'dark'>('light')

$effect(() => {
  if (theme !== undefined) return
  const root = document.documentElement
  const sync = () => { appearance = root.classList.contains('dark') ? 'dark' : 'light' }
  sync()
  const observer = new MutationObserver(sync)
  observer.observe(root, { attributeFilter: ['class'] })
  return () => observer.disconnect()
})
</script>

<Sonner
  theme={theme ?? appearance}
  {position}
  class="toaster group"
  style="font-family: inherit; --normal-bg: var(--color-popover); --normal-text: var(--color-popover-foreground); --normal-border: var(--color-border);"
  {...restProps}>
  {#snippet loadingIcon()}
    <Loader2Icon class="size-4 animate-spin" />
  {/snippet}
  {#snippet successIcon()}
    <CircleCheckIcon class="size-4" />
  {/snippet}
  {#snippet errorIcon()}
    <OctagonXIcon class="size-4" />
  {/snippet}
  {#snippet infoIcon()}
    <InfoIcon class="size-4" />
  {/snippet}
  {#snippet warningIcon()}
    <TriangleAlertIcon class="size-4" />
  {/snippet}
</Sonner>
