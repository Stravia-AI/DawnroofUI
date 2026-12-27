export const PALETTES = [
  { id: 'dawn', labelZh: '晨曦', labelEn: 'Dawn', legacyAlias: 'steel', hue: 244,
    light: 'oklch(0.462 0.092 244)', dark: 'oklch(0.762 0.082 242)' },
  { id: 'glaze', labelZh: '青釉', labelEn: 'Glaze', legacyAlias: 'sky', hue: 214,
    light: 'oklch(0.452 0.078 214)', dark: 'oklch(0.770 0.084 212)' },
  { id: 'celadon', labelZh: '青瓷', labelEn: 'Celadon', legacyAlias: 'teal', hue: 182,
    light: 'oklch(0.445 0.078 182)', dark: 'oklch(0.775 0.082 180)' },
  { id: 'moss', labelZh: '苔绿', labelEn: 'Moss', legacyAlias: 'emerald', hue: 152,
    light: 'oklch(0.448 0.088 152)', dark: 'oklch(0.775 0.088 150)' },
  { id: 'daybreak', labelZh: '破晓', labelEn: 'Daybreak', legacyAlias: 'amber', hue: 66,
    light: 'oklch(0.472 0.098 66)', dark: 'oklch(0.800 0.098 64)' },
  { id: 'terracotta', labelZh: '陶土', labelEn: 'Terracotta', legacyAlias: 'coral', hue: 30,
    light: 'oklch(0.476 0.114 30)', dark: 'oklch(0.765 0.100 28)' },
  { id: 'camellia', labelZh: '山茶', labelEn: 'Camellia', legacyAlias: 'rose', hue: 352,
    light: 'oklch(0.472 0.116 352)', dark: 'oklch(0.768 0.102 350)' },
  { id: 'indigo', labelZh: '靛青', labelEn: 'Indigo', legacyAlias: 'iris', hue: 282,
    light: 'oklch(0.466 0.106 282)', dark: 'oklch(0.772 0.094 280)' },
  { id: 'ink', labelZh: '松烟', labelEn: 'Ink', legacyAlias: null, hue: 240,
    light: 'oklch(0.340 0.016 240)', dark: 'oklch(0.785 0.014 240)' },
] as const

export const SURFACES = [
  { id: 'slate', labelZh: '青石', labelEn: 'Slate' },
  { id: 'mineral', labelZh: '宣纸', labelEn: 'Mineral' },
] as const

export type Palette = typeof PALETTES[number]['id']
export type Surface = typeof SURFACES[number]['id']
export type Theme = 'system' | 'light' | 'dark'

export const LEGACY_PALETTE_ALIASES = Object.freeze(Object.fromEntries(
  PALETTES.filter(p => p.legacyAlias !== null).map(p => [p.legacyAlias, p.id]),
))

export function resolvePalette(raw: unknown): Palette {
  return PALETTES.find(p => p.id === raw || (p.legacyAlias && p.legacyAlias === raw))?.id ?? 'dawn'
}

export function resolveSurface(raw: unknown): Surface {
  return raw === 'mineral' ? raw : 'slate'
}

export function resolveTheme(raw: unknown): Theme {
  return raw === 'dark' || raw === 'light' ? raw : 'system'
}
