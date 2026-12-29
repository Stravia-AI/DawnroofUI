import { expect, test } from 'bun:test'
import { plugin } from 'bun'
import { readFileSync } from 'node:fs'
import { compile, compileModule } from 'svelte/compiler'
import { render } from 'svelte/server'
import { CalendarDate } from '@internationalized/date'

const source = (path: string) => readFileSync(new URL(`../src/${path}.svelte`, import.meta.url), 'utf8')

// Bun 不处理 Svelte 的组件和 runes，服务端渲染也需要编译 Bits UI 的 .svelte.js。
plugin({
  name: 'svelte-ssr',
  setup(build) {
    build.onLoad({ filter: /\.svelte(\.js)?$/ }, async ({ path }) => {
      const compiler = path.endsWith('.js') ? compileModule : compile
      const result = compiler(await Bun.file(path).text(), { filename: path, generate: 'server' })
      return { contents: result.js.code, loader: 'ts' }
    })
  },
})

test('Calendar 依语言排列年月，保留完整中文星期', async () => {
  const { default: Calendar } = await import('../src/ui/calendar/calendar.svelte')
  const props = { type: 'single', placeholder: new CalendarDate(2026, 12, 1) } as const
  const zh = render(Calendar, { props: { ...props, locale: 'zh-CN', weekdayFormat: 'long' } }).body
  expect(zh).toContain('>2026年12月<')
  for (const day of '日一二三四五六') expect(zh).toContain(`星期${day}`)
  expect(render(Calendar, { props: { ...props, locale: 'en-US' } }).body).toContain('>December 2026<')
}, 30000)

test('CountryFlag 单维缩放保留比例，未知代码和空值分别显示徽章和地球', async () => {
  const { default: CountryFlag } = await import('../src/components/country-flag.svelte')
  const flag = (code: string | null, size = 'w-8') => render(CountryFlag, { props: { code, class: size } }).body
  for (const code of ['cn', 'jp', 'zz']) {
    expect(flag(code)).toContain('aspect-[4/3]')
    expect(flag(code)).toContain('w-8')
    expect(flag(code)).not.toContain('h-3')
    expect(flag(code, 'h-6')).not.toContain('w-4')
  }
  expect(flag('zz')).toContain('ZZ')
  expect(flag(null)).toContain('aspect-square')
  expect(flag(null)).toContain('<svg')
})

test('Select.Item 传递展示标签，ToggleGroup.Item 优先使用自身设置', () => {
  expect(source('ui/select/select-item')).toMatch(/<SelectPrimitive\.Item\s+bind:ref\s+\{value\}\s+\{label\}/)
  const toggle = source('ui/toggle-group/toggle-group-item')
  for (const key of ['variant', 'size']) expect(toggle).toContain(`${key} ?? ctx.${key}`)
})

test('分隔线和弹出层使用 Bits UI 实际输出的属性和变量', () => {
  const separator = source('ui/button-group/button-group-separator')
  for (const direction of ['horizontal', 'vertical']) expect(separator).toContain(`data-[orientation=${direction}]:`)
  expect(source('ui/popover/popover-content')).toContain('origin-(--bits-popover-content-transform-origin)')
  expect(source('ui/dropdown-menu/dropdown-menu-content')).not.toContain('--bits-dropdown-menu-anchor-width')
})

test('Command.Dialog 只将打开状态回调传给 Dialog，其他属性交给 Command', () => {
  const dialog = source('ui/command/command-dialog')
  expect(dialog).toContain('<Dialog.Root bind:open {onOpenChange} {onOpenChangeComplete}>')
  expect(dialog).toMatch(/<Command [^>]*\{\.\.\.restProps\}/)
})

test('Toaster 不强制安装可选依赖，显式主题优先', () => {
  const toaster = source('ui/sonner/sonner')
  expect(toaster).not.toContain('mode-watcher')
  expect(toaster).toContain('theme={theme ?? appearance}')
  expect(toaster).toContain('observer.disconnect()')
})

test('Sidebar.Rail 不触发表单提交，骨架宽度不依赖随机数', () => {
  expect(source('ui/sidebar/sidebar-rail')).toContain('type="button"')
  const skeleton = source('ui/sidebar/sidebar-menu-skeleton')
  expect(skeleton).not.toContain('Math.random')
  expect(skeleton).toContain("width = '70%'")
})

test('分页按钮支持文本和无障碍标签，容器样式不影响箭头', () => {
  for (const side of ['prev', 'next']) {
    const button = source(`ui/pagination/pagination-${side}-button`)
    expect(button).toContain('aria-label={ariaLabel}')
    expect(button).toContain('<span>{label}</span>')
    expect(button).toMatch(/<Chevron(Left|Right)Icon class="size-4"/)
  }
})
