import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const groups = {
  ui: ['scroll-area', 'otp-input'],
  components: ['status-indicator', 'virtual-list', 'virtual-log', 'date-time-picker', 'stats-range', 'time-window-controls', 'resource-toolbar', 'resource-table-actions',
    'settings-workbench', 'settings-ledger', 'settings-tile', 'switch-matrix', 'app-shell', 'page-header', 'route-page', 'route-tabs', 'split-inspector', 'metric-strip', 'auth-shell', 'authenticator-setup', 'recovery-codes-stub', 'setting-row', 'settings-section', 'form-control-row', 'technical-value', 'request-failure',
    'secret-input', 'secret-textarea', 'inline-setting-input', 'safe-markdown', 'form-sheet', 'confirm-dialog', 'preferences-toggle'],
  utils: ['clock', 'data-table-labels', 'drag-autoscroll', 'local-date-time', 'pointer-drag', 'stats-window', 'url-query-nav', 'url-query-state', 'view-state-storage', 'virtual-list',
    'settings-search', 'async-task.svelte', 'storage', 'draft-guard', 'draft-guard.svelte', 'inline-save', 'inline-draft-registry.svelte',
    'section-index', 'safe-markdown', 'bounded-text', 'key-label', 'uuid', 'reveal', 'search-combobox'],
}

test('包子路径与根入口指向相同的源码文件', () => {
  const root = resolve(import.meta.dir, '..')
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
