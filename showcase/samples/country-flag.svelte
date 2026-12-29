<script lang="ts">
import CountryFlag from '@dawnroof/ui/components/country-flag'
</script>

<div class="flex flex-wrap items-center gap-4">
  {#each ['cn', 'jp', 'zz', null] as code}
    <span class="inline-flex items-center gap-1.5">
      <CountryFlag {code} class="w-8" />{code ?? '未知'}
    </span>
  {/each}
</div>
