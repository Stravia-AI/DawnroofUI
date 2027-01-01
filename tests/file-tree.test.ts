import { expect, test } from 'bun:test'
import './svelte-ssr.js'
import { render } from 'svelte/server'
import { buildTree, fileIcon, treeKey, visibleRows } from '../src/internal/file-tree-model.js'

const items = [
  { path: 'file10.md' },
  { path: 'file2.md' },
  { path: 'dir10/z.txt' },
  { path: 'dir2/a10.txt' },
  { path: 'dir2/a2.txt' },
  { path: 'dir2/sub/test.py' },
  { path: 'dir2/intro.md', pinned: true },
] as const
const tree = buildTree(items)
const full = visibleRows(tree, true, new Map())

test('置顶在根部，目录按自然顺序排在文件前，计数包含各层文件但不重复计入置顶', () => {
  expect(full.map(row => row.name)).toEqual([
    'intro.md',
    'dir2',
    'sub',
    'test.py',
    'a2.txt',
    'a10.txt',
    'dir10',
    'z.txt',
    'file2.md',
    'file10.md',
  ])
  expect(full[0]).toMatchObject({ level: 1, path: 'dir2/intro.md' })
  expect(full[1]).toMatchObject({ level: 1, count: 3 })
  expect(full[2]).toMatchObject({ level: 2, count: 1 })
  expect(full[3]).toMatchObject({ level: 3, path: 'dir2/sub/test.py' })
})

test('忽略空路径、异常段和重复路径，不合并同名文件和目录', () => {
  const paths = ['', 'a//b', '/a', 'a/', 'a/../b', './b', ' /x', 'a', 'a/b', 'a/b', '__proto__/safe']
  const rows = visibleRows(buildTree(paths.map(path => ({ path }))), true, new Map())
  expect(
    rows
      .filter(row => row.kind === 'file')
      .map(row => row.path)
      .sort(),
  ).toEqual(['__proto__/safe', 'a', 'a/b'])
})

test('指定展开目录并折叠子目录，筛选自动展开命中路径，清空不改变原折叠状态', () => {
  const normal = new Map([['dir2/sub', false]])
  const before = visibleRows(tree, ['dir2', 'dir2/sub'], normal)
  expect(before.map(row => row.name)).not.toContain('test.py')
  expect(before.map(row => row.name)).not.toContain('z.txt')
  const filtered = visibleRows(buildTree(items, '  SUB/TEST '), true, new Map())
  expect(filtered.map(row => row.name)).toEqual(['dir2', 'sub', 'test.py'])
  expect(filtered[0]).toMatchObject({ expanded: true, count: 1 })
  expect(visibleRows(buildTree(items, ''), ['dir2', 'dir2/sub'], normal)).toEqual(before)
  expect(buildTree(items, 'missing')).toEqual([])
})

test('方向键在可见行之间移动，左键回父目录，首尾不越界，文件可用 Enter 或空格选中', () => {
  const collapsed = visibleRows(tree, false, new Map())
  expect(treeKey(collapsed, 1, 'ArrowRight')).toBe('toggle')
  expect(treeKey(full, 1, 'ArrowRight')).toBe(2)
  expect(treeKey(full, 1, 'ArrowLeft')).toBe('toggle')
  expect(treeKey(full, 5, 'ArrowLeft')).toBe(1)
  expect(treeKey(full, 3, 'ArrowLeft')).toBe(2)
  expect(treeKey(collapsed, 1, 'ArrowDown')).toBe(2)
  expect(treeKey(collapsed, 0, 'ArrowUp')).toBe(0)
  expect(treeKey(full, 6, 'Home')).toBe(0)
  expect(treeKey(full, 1, 'End')).toBe(full.length - 1)
  expect(treeKey(full, full.length - 1, 'ArrowDown')).toBe(full.length - 1)
  for (const key of ['Enter', ' ']) {
    expect(treeKey(full, 1, key)).toBe('toggle')
    expect(treeKey(full, 0, key)).toBe('select')
  }
  expect(treeKey(full, 2, 'Tab')).toBeUndefined()
})

test('按文件扩展名推断图标，未知扩展名回退', () => {
  expect(['a.MD', 'a.ts', 'a.py', 'a.sh', 'a.json', 'a.txt', 'LICENSE'].map(fileIcon)).toEqual([
    'markdown',
    'code',
    'python',
    'shell',
    'json',
    'text',
    'file',
  ])
})

test('渲染选中、置顶、脏态、微标，八项显示筛选框，支持空态覆写', async () => {
  const { default: FileTree } = await import('../src/components/file-tree.svelte')
  const entry = { path: 'note.md', pinned: true, dirty: true, badge: '<草稿>', badgeTone: 'warning' as const }
  const body = render(FileTree, { props: { items: [...items, entry], selected: entry.path } }).body
  expect(body).toContain('role="tree"')
  expect(body).toContain('aria-level="3"')
  expect(body).toContain('aria-selected="true"')
  expect(body).toContain('note.md · 置顶 · 未保存')
  expect(body).toContain('data-tone="warning"')
  expect(body).toContain('&lt;草稿')
  expect(body).toContain('type="search"')
  expect(render(FileTree, { props: { items } }).body).not.toContain('type="search"')
  expect(render(FileTree, { props: { items: [], labels: { empty: '无匹配' } } }).body).toContain('无匹配')
})
