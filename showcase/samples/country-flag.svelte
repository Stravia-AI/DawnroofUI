<script lang="ts">
import CountryFlag from '@dawnroof/ui/components/country-flag'
</script>

<div class="flex gap-4">
  {#each ['cn', 'jp', 'zz'] as code}<CountryFlag {code} class="w-8" />{code}{/each}
</div>
