import { expect, test } from 'bun:test'
import { isSafeHttpUrl, parseSafeMarkdown } from '../src/utils/safe-markdown.js'

test('仅接受带主机名和显式协议的 HTTP(S) URL', () => {
  for (const url of ['javascript:alert(1)', 'DATA:text/plain,x', 'file:///tmp', '//example.org', 'https:foo', 'http://', 'https://a\tb']) {
    expect(isSafeHttpUrl(url)).toBeNull()
  }
  expect(isSafeHttpUrl(' HTTP://Example.org ')).toBe('http://example.org/')
  expect(isSafeHttpUrl('https://example.org/docs')).toBe('https://example.org/docs')
})

test('脚本、原始图片和 Markdown 图片不会生成可加载节点', () => {
  const result = parseSafeMarkdown('<script>alert(1)</script><img src="x" onerror="bad">![icon](https://example.org/i)')
  expect(result).toEqual({ blocks: [], blockedExternalImages: 2, strippedHtmlTags: 2 })
})

test('危险链接降级为文本，安全链接保留，代码示例不作为 HTML 解析', () => {
  const result = parseSafeMarkdown('[bad](javascript:alert(1))\n\n[ok](https://example.org)\n\n```html\n<svg></svg>\n```')
  expect(result.blocks).toEqual([
    { type: 'paragraph', tokens: [{ type: 'text', text: 'bad' }] },
    { type: 'paragraph', tokens: [{ type: 'link', href: 'https://example.org/', children: [{ type: 'text', text: 'ok' }] }] },
    { type: 'code', language: 'html', code: '<svg></svg>' },
  ])
})
