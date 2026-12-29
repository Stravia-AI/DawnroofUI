<script lang="ts">
import { SettingsLedger } from '@dawnroof/ui'
import { SettingsTile } from '@dawnroof/ui'
import { Switch } from '@dawnroof/ui/ui/switch'
let enabled = $state(true)
</script>

<SettingsLedger summary={[{ label: '采集', value: enabled ? '开启' : '关闭' }]}>
  <SettingsTile title="日志"><Switch aria-label="日志采集" bind:checked={enabled} /></SettingsTile>
</SettingsLedger>
