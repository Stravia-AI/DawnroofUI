import { expect, test } from 'bun:test'
import './svelte-ssr.js'
import { render } from 'svelte/server'

const noop = () => {}

test('头像仅输出本地路径和限定图片数据，非法地址回退到首字母', async () => {
  const { Avatar } = await import('../src/ui/avatar/index.js')
  const avatar = (src: string) => render(Avatar, { props: { src, name: 'Ada Lin' } }).body
  for (const src of ['/a.png', '../img/avatar.webp', 'avatar.jpg', 'data:image/png;base64,AAAA']) {
    expect(avatar(src)).toContain(`src="${src}"`)
  }
  for (const src of ['javascript:void(0)', 'https:' + '//example.org/a', '//example.org', '/\\example.org',
    'data:text/html;base64,AAAA', 'data:image/png;base64,A', 'java\nscript:x', '']) {
    expect(avatar(src)).not.toContain('<img')
    expect(avatar(src)).toContain('AL')
  }
})

test('权限矩阵显式拒绝覆盖继承允许，缺省和恢复时沿用角色，空分组保留标题', async () => {
  const { default: Matrix } = await import('../src/components/permission-matrix.svelte')
  const groups = [
    { id: 'a', label: 'Notes', items: [{ id: 'edit', label: 'Edit', inherited: 'allow' }] },
    { id: 'b', label: 'Empty group', items: [] },
  ] as const
  const matrix = (values: Record<string, 'deny' | 'inherit'>, readonly = false) =>
    render(Matrix, { props: { groups, values, onChange: noop, readonly } }).body
  const denied = matrix({ edit: 'deny' })
  expect(denied).toContain('role="radiogroup"')
  expect(denied.match(/role="radio"/g)).toHaveLength(3)
  expect(denied).toContain('Role: Allow')
  expect(denied).toContain('Effective: Deny')
  expect(denied).toContain('Empty group')
  expect(denied).toContain('No permissions')
  expect(matrix({})).toContain('Effective: Allow')
  expect(matrix({ edit: 'inherit' })).toContain('Effective: Allow')
  expect(matrix({}, true)).not.toContain('Restore inheritance')
})

test('登录渠道区分禁用与加载，转义提示文案', async () => {
  const { default: List } = await import('../src/components/oauth-provider-list.svelte')
  const providers = [{ id: 'a', label: 'A', disabled: true }, { id: 'b', label: 'B', loading: true, hint: '<em>' }]
  const html = render(List, { props: { providers, onSelect: noop } }).body
  expect(html.match(/<button[^>]*\sdisabled/g)).toHaveLength(2)
  expect(html).toContain('aria-busy="true"')
  expect(html).toContain('&lt;em')
  const compact = render(List, { props: { providers, layout: 'compact', onSelect: noop } }).body
  expect(compact.match(/<button[^>]*\sdisabled/g)).toHaveLength(2)
  expect(compact).toContain('aria-busy="true"')
  expect(compact).toContain('aria-label="B"')
  expect(compact).toContain('title="A"')
  expect(compact).not.toContain('>B<')
})

test('账户选择和绑定行按宿主状态显示验证结果，复制空文本不可用', async () => {
  const { default: Card } = await import('../src/components/account-choice-card.svelte')
  const { default: Row } = await import('../src/components/connected-identity-row.svelte')
  const { default: Copy } = await import('../src/components/copy-action.svelte')
  const identifier = 'a•••@example.org'
  const props = { identifier, provider: 'Mail', verified: true, onConfirm: noop, onCancel: noop }
  expect(render(Card, { props }).body).toContain('Verified')
  expect(render(Card, { props }).body).toContain('data-slot="card"')
  const embedded = render(Card, { props: { ...props, embedded: true } }).body
  expect(embedded).not.toContain('data-slot="card"')
  expect(embedded.match(/type="radio"/g)).toHaveLength(2)
  expect(render(Row, { props: { identifier, name: 'Mail' } }).body).toContain('Unverified')
  const html = render(Copy, { props: { text: '' } }).body
  expect(html).toContain('Copy')
  expect(html).toMatch(/<button[^>]*\sdisabled/)
})
