import type { FileTreeIconKind, FileTreeItem } from '../components/workflow-types.js'

interface Entry {
  name: string
  path: string
  level: number
}
interface Folder extends Entry {
  kind: 'folder'
  children: Node[]
  count: number
}
interface File extends Entry {
  kind: 'file'
  item: FileTreeItem
}
type Node = Folder | File
export type FileTreeRow = File | (Folder & { expanded: boolean })

const order = new Intl.Collator(undefined, { numeric: true })
const rank = (node: Node) => (node.kind === 'folder' ? 1 : node.item.pinned ? 0 : 2)

export function buildTree(items: readonly FileTreeItem[], filter = '') {
  const query = filter.trim().toLowerCase()
  const root: Node[] = []
  const folders = new Map<string, Folder>()
  const seen = new Set<string>()
  for (const item of items) {
    const { path } = item
    if (seen.has(path) || !path.toLowerCase().includes(query)) continue
    const parts = path.split('/')
    // 忽略异常相对路径，不改写调用方用于选中的原始标识。
    if (parts.some(part => !part.trim() || part === '.' || part === '..')) continue
    seen.add(path)
    const name = parts.pop()!
    let children = root
    let prefix = ''
    let level = 1
    if (!item.pinned) {
      for (const part of parts) {
        prefix = prefix ? `${prefix}/${part}` : part
        let folder = folders.get(prefix)
        if (!folder) {
          folder = { kind: 'folder', path: prefix, name: part, level, count: 0, children: [] }
          folders.set(prefix, folder)
          children.push(folder)
        }
        folder.count++
        level++
        children = folder.children
      }
    }
    children.push({ kind: 'file', name, path, level, item })
  }
  function compare(a: Node, b: Node) {
    return rank(a) - rank(b) || order.compare(a.name, b.name)
  }
  for (const folder of folders.values()) folder.children.sort(compare)
  return root.sort(compare)
}

export function visibleRows(
  tree: Node[],
  defaults: boolean | readonly string[],
  overrides: ReadonlyMap<string, boolean>,
) {
  const initial = typeof defaults === 'boolean' ? defaults : new Set(defaults)
  const rows: FileTreeRow[] = []
  const stack = tree.slice().reverse()
  while (stack.length) {
    const node = stack.pop()!
    if (node.kind === 'file') {
      rows.push(node)
      continue
    }
    const expanded = overrides.get(node.path) ?? (typeof initial === 'boolean' ? initial : initial.has(node.path))
    rows.push({ ...node, expanded })
    if (expanded) {
      for (let i = node.children.length - 1; i >= 0; i--) stack.push(node.children[i])
    }
  }
  return rows
}

export function treeKey(rows: readonly FileTreeRow[], index: number, key: string) {
  const row = rows[index]
  if (!row) return
  switch (key) {
    case 'Home':
      return 0
    case 'End':
      return rows.length - 1
    case 'ArrowDown':
      return Math.min(index + 1, rows.length - 1)
    case 'ArrowUp':
      return Math.max(index - 1, 0)
    case 'ArrowRight':
      return row.kind === 'folder' ? (row.expanded ? index + 1 : 'toggle') : index
    case 'ArrowLeft':
      if (row.kind === 'folder' && row.expanded) return 'toggle'
      for (let i = index - 1; i >= 0; i--) if (rows[i].level < row.level) return i
      return index
    case 'Enter':
    case ' ':
      return row.kind === 'folder' ? 'toggle' : 'select'
  }
}

export function fileIcon(name: string): FileTreeIconKind {
  const extension = name.slice(name.lastIndexOf('.') + 1).toLowerCase()
  if (!name.includes('.')) return 'file'
  if (['md', 'mdx', 'markdown'].includes(extension)) return 'markdown'
  if (['py', 'pyi', 'pyw'].includes(extension)) return 'python'
  if (['sh', 'bash', 'zsh', 'fish', 'ps1'].includes(extension)) return 'shell'
  if (['json', 'jsonc', 'jsonl'].includes(extension)) return 'json'
  if (['txt', 'log', 'csv'].includes(extension)) return 'text'
  if (
    ['js', 'ts', 'tsx', 'jsx', 'html', 'css', 'svelte', 'vue', 'go', 'rs', 'java', 'c', 'cpp', 'rb', 'php'].includes(
      extension,
    )
  )
    return 'code'
  return 'file'
}
