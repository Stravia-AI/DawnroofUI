import { expect, test } from 'bun:test'
import { isSafeBrandSrc } from '../src/internal/brand-src.js'

test('品牌图片接受相对路径、网页地址与白名单图片数据', () => {
  for (const src of ['/logo.svg', '../logo.png', 'assets/logo.svg?v=2',
    'https://example.org/logo.svg', 'http://example.org/logo.png',
    'data:image/png;base64,iVBORw==', 'data:image/svg+xml;base64,PHN2Zy8+']) {
    expect(isSafeBrandSrc(src)).toBe(true)
  }
})

test('品牌图片拒绝脚本、非图片数据、混淆协议与无效地址', () => {
  for (const src of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'java\tscript:alert(1)',
    'vbscript:alert(1)', 'data:text/html;base64,AAAA', 'data:image/png;base64,A#==',
    '//example.org/file', '/\\example.org', 'https://', 'file:///logo.svg', '', null]) {
    expect(isSafeBrandSrc(src)).toBe(false)
  }
})
