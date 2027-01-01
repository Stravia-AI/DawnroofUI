import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { preprocess } from 'svelte/compiler'
import ts from 'typescript'

const groups = {
  ui: ['avatar', 'scroll-area', 'otp-input'],
  components: ['oauth-provider-icon', 'oauth-provider-list', 'account-choice-card', 'connected-identity-row', 'permission-matrix', 'copy-action',
    'shell-embed-host', 'top-nav-shell', 'explorer-shell', 'mobile-shell', 'mobile-app-bar', 'bottom-nav',
    'status-indicator', 'time-window-controls', 'timezone-select',
    'settings-workbench', 'settings-ledger', 'settings-tile', 'switch-matrix', 'app-shell', 'page-header', 'route-page', 'route-tabs', 'split-inspector', 'metric-strip', 'auth-shell', 'authenticator-setup', 'recovery-codes-stub', 'setting-row', 'settings-section', 'form-control-row', 'technical-value', 'request-failure',
    'secret-input', 'secret-textarea', 'inline-setting-input', 'safe-markdown', 'form-sheet', 'confirm-dialog', 'preferences-toggle'],
  utils: ['shell-context', 'clock', 'resource-types', 'drag-autoscroll', 'local-date-time', 'pointer-drag', 'stats-window', 'url-query-nav', 'url-query-state', 'view-state-storage',
    'settings-search', 'async-task.svelte', 'storage', 'draft-guard', 'draft-guard.svelte', 'inline-save', 'inline-draft-registry.svelte',
    'section-index', 'safe-markdown', 'bounded-text', 'key-label', 'uuid', 'reveal', 'search-combobox', 'timezone'],
}

const root = resolve(import.meta.dir, '..')

test('可选组件及专用工具通过子路径公开，不加入根入口', () => {
  const index = readFileSync(resolve(root, 'src/index.ts'), 'utf8')
  for (const path of ['components/virtual-list', 'components/virtual-log', 'components/date-time-picker', 'components/date-time-range-picker',
    'components/time-window-picker', 'components/stats-range', 'components/resource-toolbar', 'components/resource-table-actions',
    'utils/data-table-labels', 'utils/virtual-list']) {
    const ext = path.startsWith('components/') ? 'svelte' : 'ts'
    expect(Bun.resolveSync(`@dawnroof/ui/${path}`, root)).toBe(resolve(root, `src/${path}.${ext}`))
    expect(index).not.toContain(`./${path}.`)
  }
})

test('根入口和纯工具的内部依赖图不引用可选 peer（含类型、转导出和 Svelte 双脚本）', async () => {
  const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'))
  const optional = Object.keys(pkg.peerDependenciesMeta).filter(name => pkg.peerDependenciesMeta[name].optional)
  const visited = new Set<string>()
  async function visit(path: string): Promise<void> {
    if (visited.has(path)) return
    visited.add(path)
    const source = readFileSync(path, 'utf8')
    const scripts: string[] = []
    if (path.endsWith('.svelte')) {
      await preprocess(source, { script: ({ content }) => { scripts.push(content) } })
    } else scripts.push(source)
    for (const script of scripts) {
      for (const { fileName } of ts.preProcessFile(script, true, true).importedFiles) {
        const name = fileName.split('?')[0]
        if (optional.some(peer => name === peer || name.startsWith(`${peer}/`))) throw Error(`${path} → ${name}`)
        if (name.startsWith('.') || name.startsWith('@dawnroof/ui/')) {
          const target = Bun.resolveSync(name, dirname(path))
          if (/\.(?:svelte|[jt]s)$/.test(target)) await visit(target)
        }
      }
    }
  }
  await visit(resolve(root, 'src/index.ts'))
  await visit(resolve(root, 'src/utils/data-table-labels.ts'))
  expect(visited.has(resolve(root, 'src/ui/data-table/labels.ts'))).toBe(true)
  expect(visited.has(resolve(root, 'src/ui/button/button.svelte'))).toBe(true)
})

test('包子路径与根入口指向相同的源码文件', () => {
  const index = Bun.resolveSync('@dawnroof/ui', root)
  expect(index).toBe(resolve(root, 'src/index.ts'))
  const source = readFileSync(index, 'utf8')
  for (const [group, names] of Object.entries(groups)) {
    for (const name of names) {
      const path = `${group}/${name}${group === 'ui' ? '/index' : ''}`
      const component = group === 'components'
      expect(Bun.resolveSync(`@dawnroof/ui/${group}/${name}`, root)).toBe(resolve(root, `src/${path}.${component ? 'svelte' : 'ts'}`))
      expect(source).toContain(`from './${path}.${component ? 'svelte' : 'js'}'`)
    }
  }
})
