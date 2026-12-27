// 首绘前同步执行；只读宿主偏好，存储不可用时仍应用默认值。
;(() => {
  const { storagePrefix = 'dawnroof', defaultPalette, defaultSurface } = document.currentScript?.dataset ?? {}
  const root = document.documentElement
  const read = key => {
    try {
      return localStorage.getItem(`${storagePrefix}-${key}`)
    } catch {
      return null
    }
  }
  const aliases = new Map([
    ['steel', 'dawn'], ['sky', 'glaze'], ['teal', 'celadon'], ['emerald', 'moss'],
    ['amber', 'daybreak'], ['coral', 'terracotta'], ['rose', 'camellia'], ['iris', 'indigo'],
  ])
  const palettes = new Set([...aliases.values(), 'ink'])
  const palette = value => palettes.has(value) ? value : aliases.get(value)
  const surface = value => value === 'slate' || value === 'mineral' ? value : undefined
  root.dataset.palette = palette(read('palette')) ?? palette(defaultPalette) ?? 'dawn'
  root.dataset.surface = surface(read('surface')) ?? surface(defaultSurface) ?? 'slate'
  const theme = read('theme')
  root.classList.toggle('dark', theme === 'dark' || (theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches))
})()
