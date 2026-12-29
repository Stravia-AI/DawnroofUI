<script lang="ts">
import BrandMark from '@dawnroof/ui/components/brand-mark'
import { onMount } from 'svelte'
let roof = $state('')
onMount(() => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 32
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--brand')
  ctx.fill(new Path2D('M1 18 16 4 31 18H20v10H12V18Z'))
  roof = canvas.toDataURL()
})
</script>

<div class="flex items-center gap-6">
  <BrandMark class="size-10" label="檐影">
    {#snippet svg()}<svg viewBox="0 0 32 32"><path fill="currentColor" d="M1 18 16 4 31 18H20v10H12V18Z" /></svg>{/snippet}
  </BrandMark>
  {#if roof}<BrandMark src={roof} alt="檐影" class="size-10" />{/if}
</div>
