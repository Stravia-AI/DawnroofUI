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
const transpiler = new Bun.Transpiler({ loader: 'ts' })

function inspect(code: string) {
  expect(code).not.toMatch(/\b(?:inner|outer)HTML\b|\beval\s*\(|\b100(?:vh)\b|\$app\/|#lib\/|https?:\/\//)
  const ast = parse(code, { modern: true })
  const components = new Set<string>()
  JSON.stringify(ast.fragment, (_, node) => {
    if (node?.type === 'HtmlTag' || (node?.type === 'RegularElement' && node.name === 'select')) {
      throw Error('禁止原生选择框和非转义 HTML')
    }
    if (node?.type === 'Component') components.add(node.name)
    return node
  })
  return { ast, components: [...components] }
}

test('示例目录与注册表一一对应，站点页面遵守相同的模板约束', () => {
  expect(readdirSync(resolve(root, 'showcase/samples')).sort()).toEqual([...ids].map(id => `${id}.svelte`).sort())
  for (const file of readdirSync(resolve(root, 'showcase'))) {
    if (file.endsWith('.svelte')) inspect(read(`showcase/${file}`))
  }
})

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
    const { ast, components } = inspect(code)
    for (const script of [ast.module, ast.instance]) {
      for (const node of script?.content.body ?? []) {
        if (node.type !== 'ImportDeclaration') continue
        const specifier = node.source.value
        if (typeof specifier !== 'string' || !specifier.startsWith('@dawnroof/ui')) continue
        // 从包根解析，避免文档站的 Vite 别名掩盖未公开的路径。
        const target = Bun.resolveSync(specifier, root)
        const symbols = target.endsWith('.svelte') ? ['default'] : transpiler.scan(read(target)).exports
        for (const item of node.specifiers) {
          if (item.type === 'ImportNamespaceSpecifier') {
            for (const name of components) {
              const [namespace, member] = name.split('.')
              if (namespace === item.local.name) expect(symbols, specifier).toContain(member)
            }
          } else {
            const name = item.type === 'ImportDefaultSpecifier' ? 'default' :
              item.imported.type === 'Identifier' ? item.imported.name : item.imported.value
            expect(symbols, specifier).toContain(name)
          }
        }
      }
    }
    const first = ast.instance?.content.body[0]
    if (first?.type !== 'ImportDeclaration') throw Error('首条语句必须导入示例组件')
    expect(code.slice(first.start, first.end)).toBe(code.split('\n')[1].trim())
    expect(first.specifiers.some(specifier => specifier.local.name === entry.name)).toBe(true)
    const path = first.source.value
    expect(['@dawnroof/ui', `@dawnroof/ui/components/${entry.id}`, `@dawnroof/ui/ui/${entry.id}`]).toContain(path)
    // 排除仅在注释或文本中提到组件的假示例。
    expect(components.some(name => name.split('.')[0] === entry.name)).toBe(true)
    expect(compile(code, { filename, runes: true }).warnings).toEqual([])
  })
}
