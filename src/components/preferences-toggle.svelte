<script lang="ts">
import Moon from '@lucide/svelte/icons/moon'
import Sun from '@lucide/svelte/icons/sun'
import { Button } from '../ui/button/index.js'

let { locale, onToggleLocale, theme, onToggleTheme, labels = {} }: {
  locale: string
  onToggleLocale: () => void
  theme: 'dark' | 'light'
  onToggleTheme: () => void
  labels?: { english?: string; chinese?: string; light?: string; dark?: string }
} = $props()
const english = $derived(locale.split('-')[0] === 'en')
</script>

<Button variant="ghost" size="icon" aria-label={english ? labels.chinese ?? '简体中文' : labels.english ?? 'English'}
  onclick={onToggleLocale}>{english ? '中' : 'EN'}</Button>
<Button variant="ghost" size="icon" aria-label={theme === 'dark' ? labels.light ?? 'Light' : labels.dark ?? 'Dark'}
  onclick={onToggleTheme}>
  {#if theme === 'dark'}<Sun />{:else}<Moon />{/if}
</Button>
