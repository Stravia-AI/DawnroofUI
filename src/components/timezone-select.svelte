<script lang="ts">
import { untrack, type ComponentProps } from 'svelte'
import SearchCombobox from './search-combobox.svelte'
import { buildTimeZoneOptions, detectBrowserTimeZone, type TimezoneSelectLabels } from '../utils/timezone.js'

interface Props extends Pick<ComponentProps<typeof SearchCombobox>,
  'id' | 'value' | 'clearable' | 'disabled' | 'size' | 'class' | 'placeholder' | 'aria-label' |
  'aria-describedby' | 'aria-invalid' | 'locale' | 'portalProps'> {
  defaultToBrowser?: boolean
  timeZones?: readonly string[]
  labels?: Partial<TimezoneSelectLabels>
}

let {
  value = $bindable(''), defaultToBrowser = true, clearable = false, timeZones, locale, labels, ...trigger
}: Props = $props()

let opened = $state(false)
let browserTimeZone = $state('')
$effect(() => {
  // 只在客户端读取一次初值，宿主之后清空或重置时不再回填。
  const detected = detectBrowserTimeZone()
  browserTimeZone = detected
  if (untrack(() => defaultToBrowser && !clearable && !value.trim())) value = detected
})

const text = $derived({
  placeholder: labels?.placeholder ?? 'Select timezone',
  search: labels?.search ?? 'Search timezone...',
  empty: labels?.empty ?? 'No matching timezone',
  clear: labels?.clear ?? 'Clear',
  currentGroup: labels?.currentGroup ?? 'Detected',
  currentBadge: labels?.currentBadge ?? 'Current',
  utcGroup: labels?.utcGroup ?? 'UTC',
  groups: labels?.groups ?? {},
})
// 触发器直接显示 value，首次打开时才枚举并格式化时区。
const options = $derived(opened ? buildTimeZoneOptions({
  timeZones, currentValue: value, browserTimeZone, locale, labels: text, includeCurrentBadge: text.currentBadge,
}) : [])
</script>

<SearchCombobox {...trigger} bind:value {options} {clearable} {locale} labels={text}
  freeText={false} multiple={false} onCreate={undefined}
  onOpenChange={open => { if (open) opened = true }} />
