import { defaultDataTableLabels, type DataTableLabels } from '../ui/data-table/data-table.js'

/** 表格与外部工具栏共用同一套默认文案；回调也可按需覆盖。 */
export function getDataTableLabels(labels: Partial<DataTableLabels> = {}): DataTableLabels {
  return { ...defaultDataTableLabels, ...labels }
}
