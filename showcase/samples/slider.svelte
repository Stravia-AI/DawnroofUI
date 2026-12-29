<script lang="ts">
import { Slider } from '@dawnroof/ui/ui/slider'
let value = $state(40)
</script>

<Slider aria-label="音量" bind:value />
<Slider aria-label="档位" size="lg" step={10} bind:value />
<output>{value}</output>
