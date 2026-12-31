export interface SearchComboboxOption {
  value: string
  label: string
  detail?: string
  keywords?: readonly string[]
  /** 只做完整匹配的别名，避免短查询误中更长的标识符。 */
  exactKeywords?: readonly string[]
  group?: string
  disabled?: boolean
  technical?: boolean
}

/** 名称为空或与 ID 相同时只显示一次 ID。 */
export function idNameOption(item: { id: string; name?: string | null }): SearchComboboxOption {
  const name = item.name?.trim()
  return name && name !== item.id
    ? { value: item.id, label: name, detail: item.id }
    : { value: item.id, label: item.id, technical: true }
}

/** 同名组按第一次命中的顺序合并，无标题的选项归入同一个平铺列表。 */
export function filterAndGroupOptions(options: readonly SearchComboboxOption[], query: string, locale?: string) {
  const needle = query.trim().toLocaleLowerCase(locale)
  const groups = new Map<string, SearchComboboxOption[]>()
  for (const option of options) {
    const { label, value, detail, keywords, group } = option
    if (needle && !option.exactKeywords?.some(field => field.toLocaleLowerCase(locale) === needle)
      && ![label, value, detail, ...(keywords ?? [])].some(field => field?.toLocaleLowerCase(locale).includes(needle))) continue
    const heading = group?.trim() ?? ''
    const items = groups.get(heading) ?? []
    items.push(option)
    groups.set(heading, items)
  }
  return Array.from(groups, ([heading, items]) => ({ heading, items }))
}

export function canCreate(options: readonly SearchComboboxOption[], query: string, locale?: string): boolean {
  const needle = query.trim().toLocaleLowerCase(locale)
  return !!needle && !options.some(({ value, label }) =>
    [value, label].some((field) => field.trim().toLocaleLowerCase(locale) === needle),
  )
}

/** 返回占位或计数文案；只有一到两项时返回胶囊标签。 */
export function formatMultiSummary(
  values: readonly string[],
  options: readonly SearchComboboxOption[],
  placeholder: string,
  formatSelectedCount = (n: number) => `${n} selected`,
): string | string[] {
  if (!values.length) return placeholder
  if (values.length >= 3) return formatSelectedCount(values.length)
  return values.map((value) => options.find((option) => option.value === value)?.label ?? value)
}
