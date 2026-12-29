<script lang="ts">
import { PreferencesToggle } from '@dawnroof/ui'
let locale = $state('zh')
let theme = $state<'light' | 'dark' | 'system'>('light')
</script>

<div class="flex items-center gap-2">
  <PreferencesToggle {locale} mode="tri-state" bind:theme
    onToggleLocale={() => locale = locale === 'zh' ? 'en' : 'zh'} />
  {locale} / {theme}
</div>
