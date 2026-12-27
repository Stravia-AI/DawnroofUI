<script lang="ts">
import Moon from '@lucide/svelte/icons/moon'
import Sun from '@lucide/svelte/icons/sun'
import Monitor from '@lucide/svelte/icons/monitor'
import { Button } from '../ui/button/index.js'

type Theme = 'light' | 'dark' | 'system'
let { locale, onToggleLocale, mode = 'binary', theme = $bindable('light'), onToggleTheme, onThemeChange, labels = {} }: {
  locale: string
  onToggleLocale: () => void
  mode?: 'binary' | 'tri-state'
  theme?: Theme
  onToggleTheme?: () => void
  onThemeChange?: (theme: Theme) => void
  labels?: { english?: string; chinese?: string; light?: string; dark?: string; system?: string; englishShort?: string; chineseShort?: string }
} = $props()
const english = $derived(locale.split('-')[0] === 'en')
const next = $derived(theme === 'light' ? 'dark' : theme === 'dark' && mode === 'tri-state' ? 'system' : 'light')
const defaults = { light: 'Light', dark: 'Dark', system: 'System' }

function toggle() {
  if (mode === 'binary' && onToggleTheme) return onToggleTheme()
  const selected = next
  theme = selected
  // 宿主可用 onThemeChange={(value) => safeSetStorage('theme', value)}；禁用存储不影响本页切换。
  onThemeChange?.(selected)
}
</script>

<Button type="button" variant="ghost" size="icon" aria-label={english ? labels.chinese ?? '简体中文' : labels.english ?? 'English'}
  onclick={onToggleLocale}>{english ? labels.chineseShort ?? '中' : labels.englishShort ?? 'EN'}</Button>
<Button type="button" variant="ghost" size="icon" aria-label={labels[next] ?? defaults[next]} onclick={toggle}>
  {#if next === 'light'}<Sun />{:else if next === 'system'}<Monitor />{:else}<Moon />{/if}
</Button>
