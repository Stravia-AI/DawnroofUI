import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { LEGACY_PALETTE_ALIASES, PALETTES, SURFACES, resolvePalette, resolveSurface, resolveTheme } from '../src/utils/appearance.js'

const css = readFileSync(new URL('../tokens/tokens.css', import.meta.url), 'utf8')
const init = readFileSync(new URL('../tokens/appearance-init.js', import.meta.url), 'utf8')
function firstPaint(storage: Record<string, string> | null, defaults = {}) {
  const dataset: Record<string, string> = {}
  let dark = false
  runInNewContext(init, {
    document: {
      currentScript: { dataset: { storagePrefix: 'test', ...defaults } },
      documentElement: { dataset, classList: { toggle: (_: string, active: boolean) => { dark = active } } },
    },
    localStorage: { getItem: (key: string) => storage![key] },
    matchMedia: () => ({ matches: true }),
  })
  return { palette: dataset.palette, surface: dataset.surface, dark }
}

test('九套色板、旧键、CSS 与首绘结果一致', () => {
  expect(PALETTES.map(p => p.id)).toEqual(['dawn', 'glaze', 'celadon', 'moss', 'daybreak', 'terracotta', 'camellia', 'indigo', 'ink'])
  expect(LEGACY_PALETTE_ALIASES).toEqual({ steel: 'dawn', sky: 'glaze', teal: 'celadon', emerald: 'moss', amber: 'daybreak', coral: 'terracotta', rose: 'camellia', iris: 'indigo' })
  for (const { id, legacyAlias, light, dark } of PALETTES) {
    for (const key of [id, legacyAlias]) {
      if (!key) continue
      expect(resolvePalette(key)).toBe(id)
      expect(firstPaint({ 'test-palette': key })).toMatchObject({ palette: id })
      for (const [root, color] of [[':root', light], [':root.dark', dark]]) {
        const rule = css.split(`${root}[data-palette='${key}']`)[1]?.split('}')[0]
        expect(rule).toContain(`--brand: ${color};`)
      }
    }
  }
})

test('品牌顺序色阶在明暗主题中完整定义并映射到 Tailwind', () => {
  for (const suffix of ['1', '2', '3', '4', 'low', 'high']) {
    const token = `--chart-seq-${suffix}`
    for (const selector of [':root', ':root.dark']) {
      const body = css.split(`${selector} {`)[1].split('}')[0]
      expect(body).toContain(`${token}:`)
    }
    expect(css).toContain(`--color-chart-seq-${suffix}: var(${token});`)
  }
})

test('非法值回退不查对象原型', () => {
  for (const invalid of [null, '', undefined, 'constructor', '__proto__', ['ink'], {}, 0, false]) {
    expect(resolvePalette(invalid)).toBe('dawn')
    expect(resolveSurface(invalid)).toBe('slate')
    expect(resolveTheme(invalid)).toBe('system')
  }
})

test('双表面、主题以及存储受限时的首绘', () => {
  expect(SURFACES.map(s => resolveSurface(s.id))).toEqual(['slate', 'mineral'])
  expect(['dark', 'light', 'system'].map(resolveTheme)).toEqual(['dark', 'light', 'system'])
  expect(firstPaint(null)).toEqual({ palette: 'dawn', surface: 'slate', dark: true })
  expect(firstPaint(null, { defaultPalette: 'sky', defaultSurface: 'mineral' })).toEqual({ palette: 'glaze', surface: 'mineral', dark: true })
  expect(firstPaint({ 'test-theme': 'light', 'test-surface': 'mineral' })).toEqual({ palette: 'dawn', surface: 'mineral', dark: false })
})
