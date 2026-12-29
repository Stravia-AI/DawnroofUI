<script lang="ts">
import { SettingsWorkbench } from '@dawnroof/ui'
import { SettingRow } from '@dawnroof/ui'
import { Switch } from '@dawnroof/ui/ui/switch'
const sections = [{ id: 'log', label: '日志' }, { id: 'view', label: '界面' }]
const results = [{ id: 'time', sectionId: 'log', label: '记录耗时' },
  { id: 'address', sectionId: 'view', label: '显示位置' }]
let active = $state('log')
let enabled = $state<Record<string, boolean>>({ log: true, view: false })
</script>

<SettingsWorkbench {sections} {results} bind:active>
  <SettingRow title={active === 'log' ? '记录耗时' : '显示位置'}>
    <Switch aria-label="启用" bind:checked={enabled[active]} />
  </SettingRow>
</SettingsWorkbench>
