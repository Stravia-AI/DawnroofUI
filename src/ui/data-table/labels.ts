export type DataTableFilterMatchMode =
  | 'contains'
  | 'startsWith'
  | 'endsWith'
  | 'equals'
  | 'notEquals'
  | 'lessThan'
  | 'lessThanOrEqual'
  | 'greaterThan'
  | 'greaterThanOrEqual'
  | 'between'

export interface DataTableLabels {
  search: string
  columns: string
  exportCsv: string
  noResults: string
  loading: string
  rowsPerPage: string
  selectedRows: (selected: number, total: number) => string
  pageStatus: (page: number, pageCount: number) => string
  firstPage: string
  previousPage: string
  nextPage: string
  lastPage: string
  selectAllRows: string
  selectRow: (index: number) => string
  expandRow: (index: number) => string
  collapseRow: (index: number) => string
  editRow: (index: number) => string
  saveRow: (index: number) => string
  cancelRowEdit: (index: number) => string
  editCell: (column: string, index: number) => string
  saveCell: string
  cancelCellEdit: string
  sortAscending: (column: string) => string
  sortDescending: (column: string) => string
  clearSort: (column: string) => string
  clearFilters: string
  filterBy: (column: string) => string
  showFilterMenu: (column: string) => string
  hideFilterMenu: (column: string) => string
  applyFilter: string
  clearFilter: string
  matchAll: string
  matchAny: string
  matchMode: string
  addFilterRule: string
  removeFilterRule: (index: number) => string
  filterMatchMode: (mode: DataTableFilterMatchMode) => string
  reorderColumn: (column: string) => string
  resizeColumn: (column: string) => string
  reorderRow: (index: number) => string
  allValues: string
  minimum: string
  maximum: string
}

export const defaultDataTableLabels: DataTableLabels = {
  search: 'Search all columns…',
  columns: 'Columns',
  exportCsv: 'Export CSV',
  noResults: 'No results.',
  loading: 'Loading rows…',
  rowsPerPage: 'Rows per page',
  selectedRows: (selected, total) => `${selected} of ${total} row(s) selected`,
  pageStatus: (page, pageCount) => `Page ${page} of ${pageCount}`,
  firstPage: 'Go to first page',
  previousPage: 'Go to previous page',
  nextPage: 'Go to next page',
  lastPage: 'Go to last page',
  selectAllRows: 'Select all rows on this page',
  selectRow: (index) => `Select row ${index}`,
  expandRow: (index) => `Expand row ${index}`,
  collapseRow: (index) => `Collapse row ${index}`,
  editRow: (index) => `Edit row ${index}`,
  saveRow: (index) => `Save row ${index}`,
  cancelRowEdit: (index) => `Cancel editing row ${index}`,
  editCell: (column, index) => `Edit ${column} in row ${index}`,
  saveCell: 'Save cell',
  cancelCellEdit: 'Cancel cell editing',
  sortAscending: (column) => `Sort ${column} ascending`,
  sortDescending: (column) => `Sort ${column} descending`,
  clearSort: (column) => `Clear sorting for ${column}`,
  clearFilters: 'Clear filters',
  filterBy: (column) => `Filter by ${column}`,
  showFilterMenu: (column) => `Show filter menu for ${column}`,
  hideFilterMenu: (column) => `Hide filter menu for ${column}`,
  applyFilter: 'Apply',
  clearFilter: 'Clear',
  matchAll: 'Match all',
  matchAny: 'Match any',
  matchMode: 'Match mode',
  addFilterRule: 'Add rule',
  removeFilterRule: (index) => `Remove filter rule ${index}`,
  filterMatchMode: (mode) =>
    ({
      contains: 'Contains',
      startsWith: 'Starts with',
      endsWith: 'Ends with',
      equals: 'Equals',
      notEquals: 'Does not equal',
      lessThan: 'Less than',
      lessThanOrEqual: 'Less than or equal',
      greaterThan: 'Greater than',
      greaterThanOrEqual: 'Greater than or equal',
      between: 'Between',
    })[mode],
  reorderColumn: (column) => `Drag to reorder ${column} column`,
  resizeColumn: (column) => `Resize ${column} column`,
  reorderRow: (index) => `Drag to reorder row ${index}`,
  allValues: 'All',
  minimum: 'Minimum',
  maximum: 'Maximum',
}
