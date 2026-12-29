import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { compile, parse } from 'svelte/compiler'
import ts from 'typescript'
import { entries } from '../registry'

const root = resolve(import.meta.dirname, '../..')
const read = (path: string) => readFileSync(resolve(root, path), 'utf8')
const names = new Set(entries.map(entry => entry.name))
const ids = new Set(entries.map(entry => entry.id))

test('根入口导出、复合组件和每组原语均有独立条目', () => {
  expect(ids.size).toBe(entries.length)
  expect(names.size).toBe(entries.length)
  const source = ts.createSourceFile('index.ts', read('src/index.ts'), ts.ScriptTarget.Latest)
  for (const node of source.statements) {
    if (!ts.isExportDeclaration(node) || node.isTypeOnly || !node.moduleSpecifier ||
      !ts.isStringLiteral(node.moduleSpecifier) || !/^\.\/(components|ui)\//.test(node.moduleSpecifier.text)) continue
    if (!node.exportClause || !ts.isNamedExports(node.exportClause)) throw Error('新导出形式需要核对组件清单')
    for (const item of node.exportClause.elements) {
      if (!item.isTypeOnly) expect(names.has(item.name.text), item.name.text).toBe(true)
    }
  }
  for (const file of readdirSync(resolve(root, 'src/components'))) {
    if (file.endsWith('.svelte')) expect(ids.has(file.slice(0, -7)), file).toBe(true)
  }
  for (const dir of readdirSync(resolve(root, 'src/ui'), { withFileTypes: true })) {
    if (dir.isDirectory()) expect(ids.has(dir.name), dir.name).toBe(true)
  }
})

for (const entry of entries) {
  test(`${entry.name}：文档、导入与实际渲染`, () => {
    expect(entry.zh).toMatch(/\p{Script=Han}/u)
    expect(entry.description.trim()).toBeTruthy()
    expect(entry.props.length).toBeGreaterThan(0)
    for (const row of entry.props) expect(row.length === 4 && row.every(cell => cell.trim())).toBe(true)
    const filename = `showcase/samples/${entry.id}.svelte`
    const code = read(filename)
    expect(code).not.toMatch(/\b(?:inner|outer)HTML\b|\$app\/|#lib\/|https?:\/\//)
    const ast = parse(code, { modern: true })
    const first = ast.instance?.content.body[0]
    if (first?.type !== 'ImportDeclaration') throw Error('首条语句必须导入示例组件')
    expect(code.slice(first.start, first.end)).toBe(code.split('\n')[1].trim())
    expect(first.specifiers.some(specifier => specifier.local.name === entry.name)).toBe(true)
    const path = first.source.value
    expect(['@dawnroof/ui', `@dawnroof/ui/components/${entry.id}`, `@dawnroof/ui/ui/${entry.id}`]).toContain(path)
    // 排除仅在注释或文本中提到组件的假示例。
    let rendered = false
    JSON.stringify(ast.fragment, (_, node) => {
      if (node?.type === 'HtmlTag' || (node?.type === 'RegularElement' && node.name === 'select')) {
        throw Error('示例禁止原生选择框和非转义 HTML')
      }
      if (node?.type === 'Component' && node.name.split('.')[0] === entry.name) rendered = true
      return node
    })
    expect(rendered).toBe(true)
    expect(compile(code, { filename, runes: true }).warnings).toEqual([])
  })
}
