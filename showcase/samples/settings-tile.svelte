<script lang="ts">
import { SettingsTile } from '@dawnroof/ui'
import { Input } from '@dawnroof/ui/ui/input'
let saved = $state('')
let draft = $state('复核延迟')
</script>

<SettingsTile title="交接说明" dirty={draft !== saved}
  onsave={() => saved = draft} onundo={() => draft = saved}>
  <Input aria-label="交接说明" bind:value={draft} />
</SettingsTile>
