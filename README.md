# Dawnroof UI · 檐影

`@dawnroof/ui` 是 Stravia 系列应用的私有 Svelte 5 组件库。直接消费 `.svelte` 和 TypeScript 源码，不需要预构建。宿主负责路由、国际化、持久化和请求生命周期。

## 组件预览

独立克隆本仓库后，在根目录运行 `bun install --frozen-lockfile`，再进入 `showcase/` 运行 `bun install --frozen-lockfile` 和 `bun run build`。用静态服务器托管 `showcase/dist/`，通过 `#/`、`#/tokens`、`#/components/button` 等地址访问，无需配置路由回退。不要在宿主的子模块中执行上述安装步骤。

## 接入

将本仓库作为本地依赖接入，确保宿主满足 `package.json` 中的 peer 版本，尤其不要重复安装 Svelte 和 Bits UI。宿主需支持 TypeScript、Svelte 和 SVG `?raw` 导入（如 Vite）。

使用 Git Submodule 时，**禁止在子模块目录内独立运行 `bun install`**。请在宿主项目根目录统一安装依赖，避免加载两份 Svelte 或 Bits UI，导致组件无法共享上下文。将以下配置合入宿主的 `vite.config.ts`：

```ts
import { defineConfig } from 'vite'

export default defineConfig({
  resolve: { dedupe: ["svelte", "bits-ui", "mode-watcher", "svelte-sonner"] },
})
```

根入口不依赖可选 peer。使用下列功能时，请分别从 `@dawnroof/ui/components/*`、`@dawnroof/ui/ui/*` 或 `@dawnroof/ui/utils/*` 子路径导入，并按需安装依赖：

- `ui/data-table`、`components/resource-toolbar`、`components/resource-table-actions`：`@tanstack/svelte-table`。
- `ui/calendar`、`components/date-time-picker`、`components/date-time-range-picker`、`components/time-window-picker`、`components/stats-range`：`@internationalized/date`。
- `components/virtual-list`、`components/virtual-log`、`utils/virtual-list`：`@tanstack/svelte-virtual`。
- `ui/sonner`：`mode-watcher` 和 `svelte-sonner`。

`utils/resource-types`、`utils/data-table-labels` 与 `utils/view-state-storage` 不需要表格依赖。

在宿主 `src/app.css` 中导入一次，`@source` 路径相对该 CSS 文件，按实际依赖位置调整。仅使用令牌时省略 `@source`：

```css
@import '@dawnroof/ui/tokens';
@source '../node_modules/@dawnroof/ui/src';
```

入口已包含 Tailwind v4、动画、字体、路由页及表格样式。无需再导入 `tailwindcss`。`src/` 下的导入示例：

```svelte
<script lang="ts">
  import { Button } from '@dawnroof/ui/ui/button'
  import PageHeader from '@dawnroof/ui/components/page-header'
  import { resolvePalette } from '@dawnroof/ui/utils/appearance'
</script>

<PageHeader title="外观" />
<Button onclick={() => document.documentElement.dataset.palette = resolvePalette('ink')}>松烟</Button>
```

使用 `Tooltip`、`Field.Help`、带 `hint` 的 `Field.Label`、使用帮助提示的 `SettingRow` / `FormControlRow`，或默认 `wrap={false}` 的 `TechnicalValue` 时，需在应用根部用 `<Tooltip.Provider>` 包裹子树。`Field.Label` 的 `hintLabel` 可设置帮助按钮的无障碍名称。

```svelte
<script lang="ts">
  import * as Tooltip from '@dawnroof/ui/ui/tooltip'
  let { children } = $props()
</script>

<Tooltip.Provider>{@render children()}</Tooltip.Provider>
```

- `src/ui/`：45 组原语。`data-table` 使用 TanStack Table，文案从 `labels` 传入。
- `src/components/`：54 个复合组件。`simple-data-table` 不使用 TanStack，传入 `compact` 后在小于 `@2xl` 的容器内切换为卡片。`preferences-toggle` 由宿主传入当前语言、实际明暗模式和切换函数。
- `confirm-dialog` 可用 `bind:open` 或 `trigger` 片段（按钮内容）触发；`onConfirm` 返回的 Promise 完成才关闭，失败保留备注。`form-sheet` 不传提交回调与按钮文案时为只读抽屉；`dirty` 由宿主维护，控制抽屉内的放弃确认，路由离开保护仍由宿主负责。
- `src/utils/`：外观解析、剪贴板及 `cn` 等工具，也由包根入口导出。按钮链接直接使用 `href`，基路径由宿主处理。
- `tokens/`：主题、字体、布局和首绘脚本；`assets/`：品牌 SVG 及 IBM Plex Sans SC 子集与许可。`cadence.svg` 需以内联 SVG 使用才能继承页面色板。

## 页面布局

`AppShell` 管理主滚动区与侧栏。`RoutePage tabbed` 下直接放置 `PageHeader` 和 `RouteTabs sticky`，由页签向滚动区报告避让高度。`RoutePage variant="standalone"` 自带 main，仅用于壳外。设置页用 `variant="settings"` 或 `.settings-column`，通过 `--settings-row-inset` 统一设置缩进。

`RouteTabs` 的样式独立在 `@dawnroof/ui/tokens/route-tabs.css`，原有 `tokens` 和 `tokens/route-page.css` 入口继续引入。`MetricStrip` 的全局样式由 `tokens` 提供，也可以单独导入 `tokens/metric-strip.css`。`SplitInspector` 跨断点时重建面板内容，请在外层保留编辑状态，并保持组件挂载，通过 `bind:open` 控制开关。

## 登录与安全绑定

`AuthShell` 默认 `variant="quiet"`。自部署或内部系统推荐 `variant="slit"`，晨光随宿主的 `stage`（`signin`、`recover`、`verify`、`setup`、`done`）开合。对外 SaaS 推荐 `variant="pass"`，以对位十字和撕票缝呈现通行凭条，不附加装饰编号。`brand`、`headerMeta`、`footer` 和表单内容均由宿主提供。

```svelte
<script lang="ts">
  import { AuthShell, AuthenticatorSetup, AsyncTask } from '@dawnroof/ui'
  let { secret, qrDataUrl, verify } = $props()
  const task = new AsyncTask()
  let codes = $state<string[]>()
</script>

<AuthShell variant="slit" stage={codes ? 'done' : 'setup'} title={codes ? '保存恢复码' : '绑定验证器'}
  cooldownSeconds={task.cooldownSeconds} error={task.error}>
  <AuthenticatorSetup {secret} {qrDataUrl} submitting={task.busy} disabled={task.disabled}
    onSubmit={async code => {
      const result = await task.run<string[]>(signal => verify(code, signal))
      if (result) codes = result
    }} recoveryCodes={codes} />
</AuthShell>
```

- `AuthenticatorSetup` 自带表单，请勿嵌套表单。二维码只接受本地 PNG、SVG、WebP、JPEG 的 Base64 数据地址，或宿主可信 `qr` 片段。成功后传非空 `recoveryCodes` 切换为附联存根；可用 `recoveryProps` 定制文案、复制和确认回调。独立使用 `RecoveryCodesStub` 时传 `codes` 和 `bind:confirmed`，更换恢复码时由宿主重置确认状态。
- `AuthenticatorSetup` 的 `autoSubmit` 默认为 `true`，输入或粘贴完整的 6 位动态码后自动提交。设为 `false` 可改为仅手动提交。
- 单独校验使用 `OtpInput`，支持 `bind:value`、`name`、`length`（默认 6）、`inputMode`、`ariaLabel`、`digitLabel` 和 `onComplete`。默认英文文案可通过各组件的标签属性覆写。
- 在组件初始化时创建 `AsyncTask`。`run` 防重，失败返回 `undefined`；抛出带 `status: 429` 的对象时优先读 `retryAt`（毫秒时间戳或日期字符串），其次 `retryAfterMs`，默认等待 60 秒。可传 `errorMessage` 映射安全提示，`onConflict` / `onUnauthorized` 处理冲突和未登录。`cancel()` 中止在途请求，`reset()` 同时清空错误和冷却，卸载自动清理。宿主负责响应取消信号及服务端限流。

### 身份与权限

以下组件都可从包根导入。`Avatar` 仅接受相对路径和与二维码相同的图片数据地址；图片失效时显示姓名首字母。`CopyAction` 复制 `text`，可分别传入成功和失败回调。

`OAuthProviderList` 的 `layout` 默认为 `stack`；`grid` 双列布局会让奇数末项通栏，`compact` 仅显示图标并居中换行。可在 `ConnectedIdentityRow` 的 `icon` 片段中复用 `<OAuthProviderIcon icon="github" />`。在 `AuthShell` 中使用 `<AccountChoiceCard embedded ... />` 可避免嵌套卡片。

`OAuthProviderList` 通过 `onSelect(id)` 报告选择，由宿主发起登录并更新各渠道的 `loading`。未匹配到账户时用 `AccountChoiceCard` 的 `bind:value` 切换 `link` 和 `create`，校验表单及提交由宿主负责。`ConnectedIdentityRow` 的 `identifier` 需预先脱敏，解绑确认放在 `actions` 中。

`PermissionMatrix` 按跨组唯一的条目 `id` 读取 `values`，缺省或 `inherit` 使用 `item.inherited`。显式 `deny` 覆盖继承的 `allow`；宿主在 `onChange(id, value)` 中回写状态。徽章只展示结果，不替代服务端鉴权。

### 品牌替换

通过 `AuthShell` 的 `brand` 片段替换产品名和图标。`src` 支持相对路径、常规网页图片地址及与二维码相同的图片数据地址；可选 `darkSrc` 随 `.dark` 切换。仅显示文字时传 `hideLogo`。

```svelte
<script lang="ts">
  import { AuthShell } from '@dawnroof/ui'
  import BrandWordmark from '@dawnroof/ui/components/brand-wordmark'
</script>

<AuthShell>
  {#snippet brand()}
    <BrandWordmark name="云台" src="/logo.svg" darkSrc="/logo-dark.svg" />
  {/snippet}
</AuthShell>
```

也可在 `brand` 内改用以下内联图形。单独使用 `BrandMark` 时以 `svg` 片段传入图形，用 `alt` 提供名称、`class` 控制尺寸。

```svelte
<BrandWordmark name="云台">
  {#snippet logo()}
    <svg aria-hidden="true" class="size-6" viewBox="0 0 24 24" fill="currentColor">
      <path d="M2 16 12 4l10 12Z" />
    </svg>
  {/snippet}
</BrandWordmark>
```

`name` 使用 `font-brand`，默认跟随 `--font-sans`。宿主可在全局样式中注册本地字体并覆写：

```css
@font-face { font-family: 'Cloud'; src: url('/fonts/cloud.woff2') format('woff2'); font-display: swap; }
:root { --font-brand: 'Cloud', var(--font-sans); }
```

## 设置与编辑

| 场景 | 入口与用法 |
| --- | --- |
| 设置页 | `SettingsSection` 自动向 `provideSettingsSections()` 登记顶层标题。`SettingRow` 支持 `auto`、`inline`、`stacked`，全宽表单用 `FormControlRow`。 |
| 分区设置 | `SettingsWorkbench` 通过 `bind:active` 切换当前分类，提供 `results` 后支持跨分类搜索。用 `renderResult` 直接编辑命中项；自定义 `onselectresult` 时由宿主处理跳转和清空。 |
| 分格设置 | `SettingsLedger` 展示摘要并排列 `SettingsTile`，宽度达到 44rem 时按 `full/wide/narrow/half` 分配 12/7/5/6 列。`dirty` 触发格内保存和撤销，`SwitchMatrix` 在 26rem 以上可排两列。 |
| 行内编辑 | `InlineSettingInput` 按 Enter 保存、Escape 还原，失焦不提交。`provideInlineDraftRegistry()` 汇总子行的 `dirty` 和 `busy`，键盘策略见 `inline-save`。 |
| 放弃确认 | `FormSheet` 传 `guard` 后替代 `dirty`。用 `new DraftGuard({ dirty: () => baseline.dirty, busy: () => saving }, beforeLeave)` 注入可选路由钩子，打开或保存后调用 `DraftBaseline.reset()`。`ConfirmDialog` 的 `note` 可传布尔值或绑定字符串，后者由宿主重置。 |
| 敏感值与反馈 | `SecretInput`、`SecretTextarea` 的 `resetKey` 变化时重新遮掩；`TechnicalValue` 支持复制反馈，`RequestFailure` 支持重试。提示需 `Tooltip.Provider`。 |
| 内容与滚动 | `SafeMarkdown` 渲染 `parseSafeMarkdown` 的白名单节点，不加载图片。自定义滚动条用 `ScrollArea`，滚动显现用 `use:reveal`。 |
| 偏好 | `PreferencesToggle` 默认两态，`mode="tri-state" bind:theme` 加入系统模式。`safeGetStorage`、`safeSetStorage`、`safeRemoveStorage` 在存储受限时返回 `null` 或 `false`。 |
| 文本与标识 | `boundedHead`、`boundedTail` 限长；`keyLabeler` 区分重名；`idNameOption` 将名称和 ID 转为候选项；`createUuid` 生成 UUID v4。 |

## 选择器

业务表单禁用原生 `<select>`。固定短列表用 `Select`；需要搜索、分组、多选、新建或自由输入时用 `SearchCombobox`。`ConsoleModelPicker` 和 `ProjectSwitcher` 等业务专属选择器留在宿主。

```svelte
<script lang="ts">
  import { SearchCombobox, type SearchComboboxOption } from '@dawnroof/ui'
  let values = $state<string[]>([])
  const options: SearchComboboxOption[] = [
    { value: 'hz', label: '杭州', group: '浙江', keywords: ['hangzhou'] },
    { value: 'nj', label: '南京', group: '江苏' },
  ]
</script>

<SearchCombobox multiple bind:values {options} locale="zh-CN" placeholder="选择城市"
  labels={{ search: '搜索城市', empty: '没有匹配的城市' }} formatSelectedCount={(n) => `已选 ${n} 项`} />
```

选项的 `value` 应唯一。单选用 `bind:value`，`freeText` 允许直接输入任意值，可配 `clearable`。`multiple` 优先于 `freeText`，用按钮显示前两项胶囊或三项以上的计数。传入 `onCreate` 后，未匹配已有值或名称的非空输入可交给宿主新建并回写。`labels` 支持 `placeholder`、`search`、`empty`、`clear` 及 `add(query)`，默认英文；`locale` 控制大小写匹配。在 Dialog 内可传 `portalProps={{ disabled: true }}`（自由输入默认如此）。

时间窗口从 `@dawnroof/ui/components/time-window-picker` 默认导入 `TimeWindowPicker`。用 `bind:range` 绑定 `{ live, startMs, endMs }` 正跨度窗口，传 `presets={[{ label: '5m', durationMs: 300000 }]}`。预设立即切实时，手动编辑应用后固定，翻页按实际跨度平移。宿主按刷新节奏更新实时值和可选本地 `min` / `max`（`YYYY-MM-DDTHH:mm[:ss]`）；实时上限取当前时间与 `max` 较早者，向下对齐 `minuteStep`（1 或 15）。预设须符合步长、`seconds` 精度和 `maxRangeMs`。保留原 `StatsRange` 的开放桶语义和 `TimeWindowControls` 的独立回调。

时区单选用根入口的 `TimezoneSelect`。`<TimezoneSelect bind:value locale="zh-CN" labels={{ search: '搜索时区' }} />` 支持按 IANA 标识符、偏移（如 `UTC+8`）或本地化长名称搜索，保留已有别名。`locale` 不翻译界面文案。仅在客户端首次挂载且值为空时自动填入浏览器时区；`clearable` 或 `defaultToBrowser={false}` 可关闭回填。需要比较表单初值时，可在客户端用 `detectBrowserTimeZone()` 同时初始化表单和基准值。自定义 `timeZones` 仍会补入浏览器时区、UTC 和已有值，不能用作白名单校验。

选择器、菜单、气泡和对话框统一使用 `shadow-popover`，浅色为柔和阴影，深色在阴影上叠加 1px 顶光。浮层的滚动容器使用 `.dawnroof-scroll`，随明暗主题调整细滚动条颜色，并限制滚动穿透。`--brand-selected` 标记已选项，`--brand-soft` 跟随当前指针或键盘高亮。

## Badge

`Badge` 默认使用柔和中性底，避免与主按钮争夺注意力。`variant="brand"` 使用品牌淡底，`variant="contrast"` 保留原来的高对比样式。

## Quiet Architecture

将 `data-surface`、`data-palette` 和 `.dark` 放在同一个 `<html>` 元素上，这样弹层也能继承。`slate`（默认）为冷灰青石，`mineral` 为暖宣纸。浅色以向下的轻阴影区分表面，深色以檐缘顶光区分卡片和浮层。

`--primary` 跟随 `--cta`，主按钮使用石墨黑或瓷白；`--brand` 单独控制链接、选中态、焦点环和图表主色。状态色不随色板变化，徽章可用 `-soft`、`-border` 并配合形状、图标和文字表达含义。

| 色板 | `data-palette` | 旧键 |
| --- | --- | --- |
| 晨曦（默认） | dawn | steel |
| 青釉 | glaze | sky |
| 青瓷 | celadon | teal |
| 苔绿 | moss | emerald |
| 破晓 | daybreak | amber |
| 陶土 | terracotta | coral |
| 山茶 | camellia | rose |
| 靛青 | indigo | iris |
| 松烟 | ink | — |

## Console 首绘与严格 CSP

宿主构建时将 `@dawnroof/ui/tokens/appearance-init.js` 复制为同源静态文件。在允许该同源脚本的 CSP 下，将下列外部脚本放在 `<head>` 的样式表之前，不加 `async` 或 `defer`，无需允许内联脚本。

```html
<script src="/appearance-init.js" data-storage-prefix="stravia-console"
  data-default-palette="dawn" data-default-surface="slate"></script>
```

脚本只读 `stravia-console-theme`、`stravia-console-palette` 和 `stravia-console-surface`。默认前缀为 `dawnroof`。明暗偏好为 `light`、`dark` 或 `system`；存储受限时跟随系统并采用配置的默认色板和表面。首绘后由宿主同步偏好变更。

`window-material` 依赖桌面窗口行为；`proxy-select` 和 `step-up-dialog` 依赖业务数据及认证流程，均暂留宿主。

## 本地校验

以下安装命令仅适用于独立克隆的组件库，不适用于宿主内的 Git Submodule。

```sh
bun install
bun run check
bun test
python3 scripts/verify-tokens.py
```

脚本验证 OKLCH 字面量是否落在 sRGB 内，并在背景、卡片、浮层上检查正文与 CTA（至少 7:1）、次要文字、强调及语义色（至少 4.5:1）。透明混合底和实际页面叠色仍需由宿主实测。
