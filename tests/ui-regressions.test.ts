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
    const ts = new Bun.Transpiler({ loader: 'ts' })
    build.onLoad({ filter: /\.svelte(\.[jt]s)?$/ }, async ({ path }) => {
      const text = await Bun.file(path).text()
      const options = { filename: path, generate: 'server' } as const
      const result = path.endsWith('.svelte')
        ? compile(text, { ...options, css: 'injected' })
        : compileModule(path.endsWith('.ts') ? ts.transformSync(text) : text, options)
      return { contents: result.js.code, loader: 'ts' }
    })
  },
})

async function shellHtml(props: Record<string, unknown>) {
  const { default: Family } = await import('./shell-family.svelte')
  return render(Family, { props }).body
}

const standalone = 'data-mode="standalone" data-main="true" data-shortcuts="true"'
const embedded = 'data-mode="embedded" data-main="false" data-shortcuts="false"'

test('壳层默认独立，宿主下发内嵌权限，显式属性覆盖后继续向下传播', async () => {
  expect(await shellHtml({ sample: 'context' })).toContain(standalone)
  expect(await shellHtml({ sample: 'context', host: true })).toContain(embedded)
  expect(await shellHtml({ embedded: true })).toContain(embedded)
  expect(await shellHtml({ host: true, embedded: false })).toContain(standalone)
})

test('挂载点和作用域独立透传；切换独立模式时撤销宿主设置', async () => {
  const props = { host: true, portalTarget: { id: 'portal' }, scrollRoot: { id: 'scroll' } }
  const mounted = await shellHtml(props)
  expect(mounted).toContain('data-scoped="false" data-portal="portal" data-scroll="scroll"')
  const mainOnly = await shellHtml({ ...props, ownsMain: true })
  expect(mainOnly).toContain('data-main="true" data-shortcuts="false"')
  const scoped = await shellHtml({ ...props, ownsMain: true, ownsShortcuts: true, scopeOverlays: true })
  expect(scoped).toContain('data-mode="embedded" data-main="true" data-shortcuts="true" data-scoped="true"')
  expect(scoped).toContain('data-portal="portal" data-scroll="scroll"')
  expect(scoped).toContain('<main')
  expect(scoped).toContain('skip-to-content')
  const reset = await shellHtml({ ...props, scopeOverlays: true, embedded: false })
  expect(reset).toContain(`${standalone} data-scoped="false"`)
  expect(reset).not.toContain('data-portal=')
  expect(reset).not.toContain('data-scroll=')
})

test('外部滚动时不裁切长文档，也不创建第二个主滚动区', async () => {
  const props = { host: true, scrollRoot: { id: 'outer' }, scopeOverlays: true }
  for (const sample of [undefined, 'family', 'containers']) {
    const html = await shellHtml({ ...props, sample })
    expect(html).toMatch(/shell-embed-host[^"]*min-h-full/)
    expect(html).not.toMatch(/shell-embed-host[^"]*overflow-clip/)
    expect(html).not.toContain('data-portal=')
    expect(html).not.toContain('shell-main')
    if (sample !== 'family') expect(html).toContain('data-external="true"')
  }
})

test('仅独立滚动的内嵌窗格重置吸顶偏移，外滚窗格继承宿主顶栏高度', async () => {
  const props = { host: true, sample: 'context' }
  expect(await shellHtml(props)).toMatch(/--shell-sticky-offset:\s*0px/)
  expect(await shellHtml({ ...props, scrollRoot: { id: 'outer' } })).not.toContain('--shell-sticky-offset')
})

test('移动顶栏没有标题时不输出空标题；底栏支持链接和圆点读屏文案', async () => {
  const html = await shellHtml({ sample: 'primitives' })
  expect(html).not.toContain('<h1')
  expect(html).toContain('不提供标题')
  expect(html).toMatch(/<a href="\/alerts"[^>]*aria-current="page"/)
  expect(html).toContain('新通知')
  expect(html).toContain('<button type="button"')
})

test('AppShell 默认保留地标、跳转链接、品牌与导航', async () => {
  const html = await shellHtml({})
  for (const text of ['<main', 'skip-to-content', '主品牌', '展开导航', '全局告警']) expect(html).toContain(text)
})

test('内嵌 AppShell 只有指定的二级导航，告警位于锁定内容外', async () => {
  for (const embeddedNav of ['none', 'rail', 'tabs']) {
    const html = await shellHtml({ host: true, embeddedNav })
    for (const text of ['<main', 'skip-to-content', '<header', '主品牌']) expect(html).not.toContain(text)
    expect(html.includes('图标轨')).toBe(embeddedNav === 'rail')
    expect(html.includes('展开导航')).toBe(embeddedNav === 'tabs')
    expect(html).toMatch(/全局告警[\s\S]*? inert[\s\S]*?data-mode="embedded"/)
  }
})

test('三种壳共用内嵌权限、inert 和移动导航语义', async () => {
  for (const host of [false, true]) {
    const html = await shellHtml({ sample: 'family', host })
    expect(html.match(/<main\b/g) ?? []).toHaveLength(host ? 0 : 3)
    expect(html.includes('顶栏品牌')).toBe(!host)
    expect(html.split(host ? embedded : standalone)).toHaveLength(4)
    expect(html.includes('模块导航')).toBe(!host)
    for (const label of ['用户身份', '顶栏通知', '资源通知', '资源目录']) expect(html).toContain(label)
    expect(html).toMatch(/<aside[^>]*hidden[^>]*inert[^>]*>[\s\S]*?保活详情/)
    expect(html.match(/<(?:main|div)\b[^>]* inert\b/g)).toHaveLength(3)
    expect(html).toContain('家庭设备')
    expect(html).toContain('aria-current="page"')
    expect(html.includes('safe-area-inset-bottom')).toBe(!host)
  }
})

test('RoutePage、SidebarInset 与 Provider 在宿主下让出地标和视口高度', async () => {
  const html = await shellHtml({ sample: 'containers', host: true })
  expect(html).not.toContain('<main')
  expect(html).not.toContain('min-h-svh')
  expect(html).toMatch(/data-slot="sidebar-wrapper"[^>]*min-h-full/)
})

test('复合组件 SSR 传递标签、选择状态与辅助语义，虚拟日志不预渲染所有行', async () => {
  const { default: Components } = await import('./extracted-components.svelte')
  const html = render(Components).body.replaceAll('<!---->', '')
  for (const part of ['选时', '12:34:56', '上一段', '选区间', '清空搜索', '北区', '自定义操作',
    'data-shape="diamond"', 'bg-warning-soft', 'sr-only', '等待', 'role="log"', '未读记录', 'virtual-list']) {
    expect(html, part).toContain(part)
  }
  expect(html).not.toContain('aria-invalid="true"')
  expect(html).not.toContain('记录 1')
}, 30000)

test('工具栏首帧呈现桌面布局，保留可移除的下线条件并忽略无效筛选值', async () => {
  const { default: Toolbar } = await import('../src/components/resource-toolbar.svelte')
  const html = render(Toolbar, { props: {
    groups: [{ id: 'id', label: '地区', options: [] }, { id: 'sparse', label: '状态', options: [] }],
    filters: { id: ['已下线'], sparse: undefined } as unknown as Record<string, string[]>,
  } }).body
  expect(html).toContain('<kbd')
  expect(html).toContain('已下线')
  const { default: Actions } = await import('../src/components/resource-table-actions.svelte')
  const controller = { getTable: () => ({ getAllLeafColumns: () => [{ getCanHide: () => false, getCanSort: () => false }] }) }
  for (const unified of [false, true]) {
    const output = render(Actions, { props: { controller: controller as never, columns: 'grid', unified } }).body
    expect(output).not.toContain('<button')
  }
})

test('零长或倒序时间范围不能翻页，非日期时间字段保留原输入', async () => {
  const { default: StatsRange } = await import('../src/components/stats-range.svelte')
  for (const startMs of [1, 2]) {
    const html = render(StatsRange, { props: { range: { startMs, endMs: 1, live: false } } }).body
    for (const label of ['Previous', 'Next']) {
      const button = html.match(new RegExp(`<button[^>]*aria-label="${label}"[^>]*>`))?.[0]
      expect(button).toContain('disabled')
    }
  }
  const { default: Picker } = await import('../src/components/date-time-picker.svelte')
  for (const type of ['time', 'date', 'datetime'] as const) {
    const html = render(Picker, { props: { type, value: 'T12:34', id: 'probe' } }).body
    expect(html).toContain('value="T12:34"')
  }
})

test('Calendar 依语言排列年月，保留完整中文星期', async () => {
  const { default: Calendar } = await import('../src/ui/calendar/calendar.svelte')
  const props = { type: 'single', placeholder: new CalendarDate(2026, 12, 1) } as const
  const zh = render(Calendar, { props: { ...props, locale: 'zh-CN', weekdayFormat: 'long' } }).body
  expect(zh).toContain('>2026年12月<')
  for (const day of '日一二三四五六') expect(zh).toContain(`星期${day}`)
  expect(render(Calendar, { props: { ...props, locale: 'en-US' } }).body).toContain('>December 2026<')
  for (const captionLayout of ['dropdown-months', 'dropdown-years'] as const) {
    const html = render(Calendar, { props: { ...props, locale: 'zh-CN', numberOfMonths: 2, captionLayout } }).body
    const labels = captionLayout === 'dropdown-months' ? ['2026年', '2027年'] : ['12月', '1月']
    for (const label of labels) expect(html).toContain(`>${label}<`)
  }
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

test('虚拟列表不回传 core 默认选项，选项更新驱动提交且卸载行清理测量缓存', () => {
  const list = source('components/virtual-list')
  expect(list).not.toContain('...virtualizer.options')
  expect(list).toMatch(/optionsVersion\+\+[\s\S]*void optionsVersion[\s\S]*virtualizer\._willUpdate\(\)/)
  expect(list).toMatch(/destroy\(\)\s*\{\s*virtualizer\.measureElement\(null\)/)
})

test('虚拟日志的定位同时观察可见高度和活动信号，恢复使用原滚动位置', () => {
  const log = source('components/virtual-log')
  expect(log).toContain('bind:clientHeight={height}')
  expect(log).toMatch(/void activityKey\s+if \(!height[^\n]+return/)
  expect(log).toContain('list.scrollToOffset(previousTop)')
})

test('Select.Item 传递展示标签', () => {
  expect(source('ui/select/select-item')).toMatch(/<SelectPrimitive\.Item\s+bind:ref\s+\{value\}\s+\{label\}/)
})

async function fixture() {
  const { default: Fixture } = await import('./ui-regressions.svelte')
  const { body, head } = render(Fixture)
  return { body: body.replaceAll('<!---->', ''), head }
}

test('ToggleGroup.Item 优先使用自身的样式和尺寸', async () => {
  expect((await fixture()).body).toContain('data-slot="toggle-group-item" data-variant="outline" data-size="sm"')
})

test('横向 Field 的数字控件限宽不影响 Field.Title', async () => {
  const { body, head } = await fixture()
  expect(body).toContain('data-slot="field" data-orientation="horizontal" data-size="number"')
  expect(body).toContain('--field-control-width: 7rem')
  expect(body).toContain('data-slot="field-title"')
  expect(body).toContain(':is([data-slot=field-label],[data-slot=field-title])]:flex-auto')
  expect(head).toMatch(/:not\([^)]*field-title[^)]*\)[^{]*\{\s*max-width:/)
})

test('RadioGroup 默认项隐藏辅助文字，分段项直接展示内容', async () => {
  const { body } = await fixture()
  expect(body).toContain('data-slot="radio-group" data-variant="default"')
  expect(body).toContain('data-slot="radio-group-indicator"')
  expect(body).toContain('<span class="sr-only">普通单选</span>')
  expect(body).toContain('data-slot="segmented-control" data-variant="segmented"')
  expect(body).toMatch(/data-slot="segmented-control-item"[^>]*>分段选项<\/button>/)
})

test('大号 Slider 即使指定 vertical 也保持根节点与轨道均为横向', async () => {
  const { body } = await fixture()
  expect(body).toMatch(/data-slot="slider" data-size="lg"[^>]*data-orientation="horizontal"/)
  expect(body).toContain('data-slot="slider-track" data-orientation="horizontal"')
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

test('Toaster 在 SSR 下支持默认和显式主题，透传通知区域标签', async () => {
  const { default: Toaster } = await import('../src/ui/sonner/sonner.svelte')
  for (const theme of [undefined, 'dark'] as const) {
    const { body } = render(Toaster, { props: { theme, containerAriaLabel: '通知' } })
    expect(body).toContain('aria-label="通知 ')
    expect(body).toContain('aria-live="polite"')
  }
  // Sonner 在 SSR 时不输出主题，监听器也只在客户端执行。
  const toaster = source('ui/sonner/sonner')
  expect(toaster).not.toContain('mode-watcher')
  expect(toaster).toContain('theme={theme ?? appearance}')
  expect(toaster).toContain('observer.disconnect()')
})

test('Sidebar 只裁切横向溢出，Rail 不提交表单，骨架支持默认和自定义宽度', async () => {
  const { body } = await fixture()
  expect(body).toMatch(/data-slot="sidebar-wrapper"[^>]*overflow-x-clip/)
  expect(body).toMatch(/<button [^>]*data-slot="sidebar-rail"[^>]*type="button"/)
  expect(body).toContain('--skeleton-width: 70%')
  expect(body).toContain('--skeleton-width: 55%')
})

test('分页按钮支持文本和无障碍标签，容器样式不影响箭头', async () => {
  const { body } = await fixture()
  for (const [side, label] of [['prev', '上'], ['next', '下']]) {
    const button = body.split(`aria-label="前往${label}一页"`)[1]?.split('</button>')[0]
    expect(button).toContain(`<span>${label}页</span>`)
    expect(button).toContain(`${side}-probe`)
    expect(button).toMatch(/<svg [^>]*class="[^"]*size-4"/)
    expect(button).not.toMatch(/<svg [^>]*-probe/)
  }
})
