export interface ResourceFilterGroup {
  id: string
  label: string
  options: readonly { value: string; label: string; disabled?: boolean; count?: number }[]
  /** 选项很多时，用可搜索的多选框代替按钮组。 */
  searchable?: boolean
}

export interface ResourceTableLabels {
  sort?: string
  view?: string
  columns?: string
}
