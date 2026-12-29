<script lang="ts">
import BrandWordmark from '@dawnroof/ui/components/brand-wordmark'
import House from '@lucide/svelte/icons/house'
</script>

<BrandWordmark name="檐影 Dawnroof" hideLogo class="text-xl" />
<BrandWordmark name="Dawnroof" class="text-xl">
  {#snippet logo()}<House class="text-brand" />{/snippet}
</BrandWordmark>
