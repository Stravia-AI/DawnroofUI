export type Prop = [name: string, type: string, fallback: string, description: string]
export interface Entry {
  id: string
  name: string
  zh: string
  group: string
  description: string
  props: Prop[]
  keywords?: string
}

const editorSizeProps: Prop[] = [
  ['height / minHeight / maxHeight', 'string', '自动', '整个组件的 CSS 高度和上下限'],
  ['fill', 'boolean', 'false', '填满有明确高度的父容器，显式 height 优先'],
  ['expandable / expanded', 'boolean', 'true / false', '允许放大 / 可绑定放大状态，按 Escape 退出'],
  ['onexpandedchange', '(expanded: boolean) => void', '—', '用户放大或退出时通知'],
]

export const entries: Entry[] = [
  {
    id: 'app-shell', name: 'AppShell', zh: '应用外壳', group: '外壳与布局',
    description: '在桌面折叠侧栏，在窄屏打开抽屉。可用 Ctrl+B 切换。',
    props: [
      ['embedded', 'boolean', '继承', '显式值优先于宿主'],
      ['embeddedNav', 'none | rail | tabs', 'none', '内嵌时的二级导航'],
      ['statusBanners', 'Snippet', '—', '内容上方的通知条'],
      ['busy', 'boolean', 'false', '锁定操作内容，不锁定通知条'],
      ['sidebar', 'Snippet<[boolean]>', '必填', '接收折叠状态'],
      ['collapsed', 'boolean', 'false', '桌面侧栏收起'],
      ['drawerOpen', 'boolean', 'false', '移动抽屉展开'],
    ],
  },
  {
    id: 'shell-embed-host', name: 'ShellEmbedHost', zh: '内嵌宿主', group: '外壳与布局',
    description: '将 HomeFlow 放进 NAS 窗格，切换同一应用的独立外壳、无导航、图标轨与水平导航。',
    props: [
      ['scopeOverlays', 'boolean', 'false', '限定壳层抽屉范围；外部滚动时须另传定位容器，否则使用视口'],
      ['portalTarget', 'HTMLElement | null', '—', '仅指定挂载点不改变视口定位；开启作用域时需设置 position: relative'],
      ['scrollRoot', 'HTMLElement | null', '—', '交由外层滚动并定位吸顶页签'],
      ['ownsMain / ownsShortcuts', 'boolean', 'false', '分别授权主地标和全局快捷键'],
    ],
  },
  {
    id: 'top-nav-shell', name: 'TopNavShell', zh: '顶栏模块壳', group: '外壳与布局',
    description: '窄屏自动换行。切换模块保留输入，应用配置后可在倒计时条内取消。',
    props: [
      ['brand / nav / headerTrailing', 'Snippet', '—', '顶栏品牌、模块和操作区'],
      ['sticky', 'boolean', 'true', '固定顶栏'],
      ['identity / statusBanners', 'Snippet', '—', '身份与通知区'],
      ['busy', 'boolean', 'false', '锁定主区'],
      ['embedded', 'boolean', '继承', '隐藏顶栏，使用宿主高度'],
    ],
  },
  {
    id: 'explorer-shell', name: 'ExplorerShell', zh: '资源管理壳', group: '外壳与布局',
    description: '选择数据集与目录，拖动分隔条调整详情宽度。窄窗格内资源树与详情改用抽屉。',
    props: [
      ['sidebar / inspector', 'Snippet', '—', '资源树与详情'],
      ['sidebarWidth', 'string', '15rem', '桌面树栏宽度'],
      ['collapsed / sidebarOpen', 'boolean', 'false', '桌面折叠与窄屏抽屉分别绑定'],
      ['inspectorOpen', 'boolean', 'false', '显示详情'],
      ['keepAlive', 'boolean', 'false', '隐藏时保留详情 DOM'],
      ['embedded', 'boolean', '继承', '使用宿主高度与地标'],
    ],
  },
  {
    id: 'mobile-shell', name: 'MobileShell', zh: '移动应用壳', group: '外壳与布局',
    description: '在 390px 窗格内切换页面，点击灯具打开半屏控制面板。',
    props: [
      ['header / bottomNav', 'Snippet', '—', '顶部与底部栏'],
      ['sheet', 'Snippet', '—', '底部控制面板'],
      ['sheetOpen', 'boolean', 'false', '控制面板展开状态'],
      ['sheetHeight', 'string', 'auto', '默认贴合内容，也可指定面板高度'],
      ['embedded', 'boolean', '继承', '使用宿主安全区'],
    ],
  },
  {
    id: 'mobile-app-bar', name: 'MobileAppBar', zh: '移动顶栏', group: '外壳与布局',
    description: '在标题两侧放置触控操作，独立使用时避让顶部安全区。',
    props: [
      ['title / subtitle', 'string', '—', '主副标题'],
      ['leading / titleSlot / trailing', 'Snippet', '—', '前置、标题与后置内容'],
    ],
  },
  {
    id: 'bottom-nav', name: 'BottomNav', zh: '底部导航', group: '外壳与布局',
    description: '在三到五个主页面间切换，可用徽标或圆点提示更新。',
    props: [
      ['items', 'BottomNavItem[]', '必填', '图标、标签与提示；有 href 时渲染链接'],
      ['onnavigate', '(item, event) => void', '—', '点击导航项时回调，可阻止默认跳转'],
      ['dotLabel', 'string', '有更新', '更新圆点的读屏文案'],
      ['current', 'string', '—', '当前页面标识，可双向绑定'],
    ],
  },
  {
    id: 'route-page', name: 'RoutePage', zh: '路由页面', group: '外壳与布局',
    description: '按内容密度限制阅读宽度和段间距。',
    props: [
      ['variant', "'workspace'|'settings'|'table'|'canvas'|'split'|'reading'|'standalone'", 'workspace', '页面布局'],
      ['gap', "'default'|'compact'", 'default', '内容间距'],
    ],
  },
  {
    id: 'page-header', name: 'PageHeader', zh: '页面标题', group: '外壳与布局',
    description: '将页面名称、说明与主要动作放在同一行。',
    props: [
      ['title', 'string', '必填', '页面标题'],
      ['description', 'string|Snippet', '—', '重要说明'],
      ['actions', 'Snippet', '—', '操作区'],
    ],
  },
  {
    id: 'route-tabs', name: 'RouteTabs', zh: '路由页签', group: '外壳与布局',
    description: '用链接表达同级页面，切换下划线与胶囊样式。', keywords: '导航 tabs',
    props: [
      ['items', 'readonly\xa0RouteTabItem[]', '必填', '导航链接'],
      ['current', 'string', '必填', '当前标识'],
      ['variant', "'line'|'pill'", 'line', '选中样式'],
    ],
  },
  {
    id: 'split-inspector', name: 'SplitInspector', zh: '分栏检查器', group: '外壳与布局',
    description: '拖动分隔线调整详情宽度，空间不足时改用堆叠视图。',
    props: [
      ['label', 'string', '必填', '详情可访问名称'],
      ['open', 'boolean', 'false', '展开详情'],
      ['width', 'number', '440', '面板宽度（像素）'],
      ['inspector', 'Snippet', '必填', '详情内容'],
    ],
  },
  {
    id: 'metric-strip', name: 'MetricStrip', zh: '指标条', group: '外壳与布局',
    description: '在一行中比较统计值，可模拟加载和数据缺失。',
    props: [
      ['items', 'readonly\xa0MetricItem[]', '必填', '指标列表'],
      ['ariaLabel', 'string', '必填', '读屏名称'],
      ['loading', 'boolean', 'false', '显示占位骨架'],
    ],
  },
  {
    id: 'settings-workbench', name: 'SettingsWorkbench', zh: '设置工作台', group: '外壳与布局',
    description: '在分区之间切换，输入关键词聚焦设置项。',
    props: [
      ['sections', 'readonly\xa0SettingsWorkbenchSection[]', '必填', '分类列表'],
      ['active', 'string', '空字符串', '选中分区'],
      ['query', 'string', '空字符串', '检索文本'],
      ['results', 'readonly\xa0SettingsSearchResult[]', '—', '搜索范围'],
    ],
  },
  {
    id: 'settings-ledger', name: 'SettingsLedger', zh: '设置分格', group: '外壳与布局',
    description: '将设置分为摘要与独立可操作的栏目。',
    props: [
      ['summary', 'readonly\xa0SettingsSummaryItem[]', '—', '顶部摘要'],
      ['summaryAriaLabel', 'string', '配置摘要', '摘要读屏名称'],
      ['children', 'Snippet', '必填', '主体内容'],
    ],
  },
  {
    id: 'settings-tile', name: 'SettingsTile', zh: '设置单元', group: '外壳与布局',
    description: '只在草稿变更时显示保存与撤销操作。',
    props: [
      ['title', 'string', '必填', '标题'],
      ['span', "'full'|'wide'|'narrow'|'half'", 'full', '分格占宽'],
      ['dirty', 'boolean', 'false', '存在未保存修改'],
    ],
  },
  {
    id: 'switch-matrix', name: 'SwitchMatrix', zh: '开关矩阵', group: '外壳与布局',
    description: '用一组受控开关选择通知范围。',
    props: [
      ['items', 'readonly\xa0SwitchMatrixItem[]', '必填', '开关列表'],
      ['columns', '1|2', '2', '列数'],
      ['onchange', '(id:string,checked:boolean)=>void', '—', '状态变更回调'],
    ],
  },
  {
    id: 'settings-section', name: 'SettingsSection', zh: '设置分区', group: '外壳与布局',
    description: '通过标题和锚点组织相关设置行。',
    props: [
      ['id', 'string', '必填', '分区标识'],
      ['title', 'string', '必填', '分区标题'],
      ['children', 'Snippet', '必填', '主体内容'],
    ],
  },
  {
    id: 'setting-row', name: 'SettingRow', zh: '设置行', group: '外壳与布局',
    description: '并排呈现设置说明和操作控件。',
    props: [
      ['title', 'string', '必填', '设置名称'],
      ['layout', "'auto'|'inline'|'stacked'", 'auto', '排版方式'],
      ['hint', 'string', '—', '补充提示'],
    ],
  },
  {
    id: 'form-control-row', name: 'FormControlRow', zh: '表单控件行', group: '外壳与布局',
    description: '用显式标签关联输入控件及帮助信息。',
    props: [
      ['label', 'string', '必填', '字段名称'],
      ['labelFor', 'string', '必填', '控件标识'],
      ['hint', 'string', '—', '字段提示'],
    ],
  },
  {
    id: 'editor-actions', name: 'EditorActions', zh: '编辑操作栏', group: '外壳与布局',
    description: '在编辑区末尾收纳常用动作。',
    props: [
      ['children', 'Snippet', '必填', '主体内容'],
      ['data-slot', 'string', '—', '自定义插槽标识'],
    ],
  },
  {
    id: 'avatar', name: 'Avatar', zh: '头像', group: '基础原语 · 数据与反馈',
    description: '支持三种尺寸。图片不安全或加载失败时，显示姓名前两个词的首字母。',
    props: [
      ['name', 'string', '必填', '无障碍名称和首字母来源'],
      ['src', 'string', '—', '相对路径或 PNG、JPEG、WebP、SVG 的 Base64 图片地址'],
      ['size', 'sm | md | lg', 'md', '头像尺寸'],
      ['status', 'Snippet', '—', '右下角状态点，自带无障碍说明'],
    ],
  },
  {
    id: 'oauth-provider-icon', name: 'OAuthProviderIcon', zh: '登录渠道图标', group: '品牌与认证',
    description: '在已绑定身份等场景复用登录图标。图标仅作装饰，渠道名称由宿主提供。',
    props: [
      ['icon', "OAuthProviderItem['icon']", '盾牌', '内置渠道标识，未指定或 custom 时显示盾牌'],
      ['class', 'string', 'size-5', '调整图标大小与颜色'],
    ],
  },
  {
    id: 'oauth-provider-list', name: 'OAuthProviderList', zh: '第三方登录列表', group: '品牌与认证',
    description: '选择登录渠道后只回传标识，跳转由宿主处理。禁用和加载中的渠道不可选。',
    props: [
      ['providers', 'readonly OAuthProviderItem[]', '必填', '唯一 id、label，可选 icon、disabled、loading、hint'],
      ['providers[].icon', 'wechat | qq | alipay | microsoft | google | github | oidc | custom', '盾牌', '内置图标或自定义片段'],
      ['layout', 'stack | grid | compact', 'stack', '单列、双列（奇数末项通栏）或居中换行图标栏'],
      ['customIcon', 'Snippet<[OAuthProviderItem]>', '—', '接收 custom 渠道'],
      ['onSelect', '(id: string) => void', '必填', '选择渠道'],
    ],
  },
  {
    id: 'account-choice-card', name: 'AccountChoiceCard', zh: '账户选择卡', group: '品牌与认证',
    description: '回调未匹配账户时，在绑定和新建之间切换。宿主提供校验与提交逻辑。',
    props: [
      ['provider / identifier', 'string', '必填', '渠道名称和标识提示'],
      ['verified', 'boolean', 'false', '显示已验证徽章'],
      ['embedded', 'boolean', 'false', '嵌入认证外壳时去掉外层卡片和水平内边距'],
      ['value', 'link | create', 'link', '当前选择，可双向绑定'],
      ['disabled', 'boolean', 'false', '禁用切换和确认'],
      ['linkContent / createContent', 'Snippet', '—', '当前选项下的校验表单'],
      ['onCancel', '() => void', '必填', '取消或返回'],
      ['onConfirm', '(choice: AccountChoice) => void', '必填', '确认当前选择'],
      ['labels', 'Partial<Record<…, string>>', '英文', 'verified、choice、link、create、cancel、confirm'],
    ],
  },
  {
    id: 'connected-identity-row', name: 'ConnectedIdentityRow', zh: '已绑定身份', group: '品牌与认证',
    description: '展示渠道、验证状态和最近登录时间。宿主负责脱敏，并用确认对话框保护解绑操作。',
    props: [
      ['name / identifier', 'string', '必填', '渠道名称与可展示的标识'],
      ['verified', 'boolean', 'false', '验证状态'],
      ['lastLogin', 'string', '—', '已格式化的时间'],
      ['icon', 'Snippet', '头像', '渠道图标'],
      ['actions', 'Snippet', '—', '行尾操作'],
      ['labels', 'Partial<Record<…, string>>', '英文', 'verified、unverified、lastLogin'],
    ],
  },
  {
    id: 'permission-matrix', name: 'PermissionMatrix', zh: '权限矩阵', group: '业务复合组件',
    description: '用方向键切换继承、允许和拒绝。显式选择覆盖角色继承，恢复继承后重新显示角色结果。仅展示，不执行鉴权。',
    props: [
      ['groups', 'readonly PermissionGroup[]', '必填', '分组 id、label 和 items；条目 id 跨组唯一'],
      ['groups[].items', 'readonly { id, label, description?, inherited, disabled? }[]', '必填', 'inherited 为 allow 或 deny'],
      ['values', 'Readonly<Partial<Record<string, PermissionValue>>>', '必填', '按条目 id 传入 inherit、allow 或 deny，缺省继承'],
      ['onChange', '(id: string, value: PermissionValue) => void', '必填', '由宿主回写单项选择'],
      ['readonly', 'boolean', 'false', '只读并隐藏恢复按钮'],
      ['disabled', 'boolean', 'false', '禁用所有操作'],
      ['labels', 'Partial<Record<…, string>>', '英文', 'inherit、allow、deny、source、effective、reset、empty'],
    ],
  },
  {
    id: 'copy-action', name: 'CopyAction', zh: '复制按钮', group: '业务复合组件',
    description: '复制纯文本并播报结果。内容为空或复制中时禁用按钮。',
    props: [
      ['text', 'string', '必填', '待复制的文本'],
      ['inline', 'boolean', 'false', '紧凑按钮，预留反馈宽度'],
      ['copyLabel / copiedLabel / copyErrorLabel', 'string', 'Copy / Copied / Copy failed', '默认、成功和失败文案'],
      ['onCopied', '() => void', '—', '复制成功'],
      ['onCopyError', '(error: unknown) => void', '—', '复制失败'],
    ],
  },
  {
    id: 'auth-shell', name: 'AuthShell', zh: '认证外壳', group: '品牌与认证',
    description: '在静谧、天光与票根三种背景间切换。', keywords: '登录 票根',
    props: [
      ['variant', "'quiet'|'slit'|'pass'", 'quiet', '视觉样式'],
      ['title', 'string', '空字符串', '认证标题'],
      ['brand', 'Snippet', '—', '品牌槽'],
      ['error', 'string', '—', '错误信息'],
    ],
  },
  {
    id: 'authenticator-setup', name: 'AuthenticatorSetup', zh: '验证器设置', group: '品牌与认证',
    description: '输入六位数字，观察自动提交与错误反馈。',
    props: [
      ['class', 'string', '—', '外层样式，默认最大宽度 max-w-sm'],
      ['secret', 'string', '必填', '用于手动绑定验证器的密钥'],
      ['autoSubmit', 'boolean', 'true', '填满后提交'],
      ['onSubmit', '(code:string)=>unknown', '必填', '提交回调'],
    ],
  },
  {
    id: 'recovery-codes-stub', name: 'RecoveryCodesStub', zh: '恢复码存根', group: '品牌与认证',
    description: '对比短码与长码的排版，并确认保存。',
    props: [
      ['codes', 'readonly string[]', '必填', '码列表'],
      ['confirmed', 'boolean', 'false', '确认状态'],
      ['copyLabel', 'string', 'Copy\xa0all', '复制按钮文本'],
    ],
  },
  {
    id: 'brand-mark', name: 'BrandMark', zh: '品牌图形', group: '品牌与认证',
    description: '使用 SVG 插槽或本地图片替换图形。',
    props: [
      ['svg', 'Snippet', '—', '自定义矢量图'],
      ['src', 'string', '—', '本地图片'],
      ['state', "'static'|'launch'|'running'|'complete'", 'static', '动效阶段'],
    ],
  },
  {
    id: 'brand-wordmark', name: 'BrandWordmark', zh: '品牌字标', group: '品牌与认证',
    description: '以品牌字体呈现名称，也可通过插槽添加图形。',
    props: [
      ['name', 'string', '—', '品牌名称'],
      ['logo', 'Snippet', '—', '图形槽'],
      ['hideLogo', 'boolean', '—', '隐藏图形'],
    ],
  },
  {
    id: 'search-combobox', name: 'SearchCombobox', zh: '可搜索选择框', group: '业务复合组件',
    description: '按名称或关键词筛选，支持单选和多选。输入法组词时不提交。', keywords: '搜索 下拉 筛选',
    props: [
      ['options', 'readonly\xa0SearchComboboxOption[]', '必填', '选项'],
      ['value', 'string', '空字符串', '单选值'],
      ['multiple', 'boolean', 'false', '允许多选'],
      ['values', 'string[]', '[]', '多选值'],
    ],
  },
  {
    id: 'timezone-select', name: 'TimezoneSelect', zh: '时区选择器', group: '业务复合组件',
    description: '按地区、城市、UTC 偏移或本地化名称搜索。默认采用浏览器时区，编辑时保留已有标识符。', keywords: '时区 搜索 IANA UTC',
    props: [
      ['value', 'string', '空字符串', '绑定时区标识符，不接受自由输入'],
      ['defaultToBrowser', 'boolean', 'true', '客户端首次挂载时填充不可清空的空值'],
      ['clearable', 'boolean', 'false', '允许清空，不自动填充'],
      ['timeZones', 'readonly string[]', 'Intl 列表', '自定义候选，另保留浏览器时区、UTC 和已有值'],
      ['locale', 'string', '系统语言', '本地化时区名称的搜索语言'],
      ['labels', 'Partial<TimezoneSelectLabels>', '英文', '占位、搜索、空态、清空、分组和当前标记'],
      ['portalProps', 'Popover.PortalProps', '—', '弹层挂载配置'],
    ],
  },
  {
    id: 'inline-setting-input', name: 'InlineSettingInput', zh: '行内编辑', group: '业务复合组件',
    description: '输入新名称后按 Enter 保存，按 Escape 取消。',
    props: [
      ['value', 'string', '必填', '当前文本'],
      ['onSave', '(next:string)=>void|string|Promise<void|string>', '必填', '保存回调'],
      ['saveLabel', 'string', 'Save', '保存文案'],
    ],
  },
  {
    id: 'technical-value', name: 'TechnicalValue', zh: '技术文本', group: '业务复合组件',
    description: '界面只显示简写，复制时保留完整内容。默认不换行时需外层 Tooltip.Provider。',
    props: [
      ['value', 'string', '必填', '原始值'],
      ['display', 'string', 'value', '显示文本'],
      ['copyable', 'boolean', 'false', '启用复制'],
    ],
  },
  {
    id: 'chat-message', name: 'ChatMessage', zh: '对话消息', group: '业务复合组件',
    description: '用户气泡靠右，助手正文平铺。可切换为文档布局。',
    props: [
      ['role', 'user | assistant | system | tool', '必填', '消息角色'],
      ['layout', 'bubble | document', 'bubble', '消息布局'],
      ['class / bubbleClass', 'string', '—', '根节点与气泡样式'],
      ['aria-label', 'string', '—', '消息的无障碍名称'],
      ['meta / actions', 'Snippet', '—', '气泡外的元数据与操作'],
      ['density', 'comfortable | compact', 'comfortable', '行间距'],
      ['state', 'streaming | done | aborted | error', 'done', '生成状态'],
    ],
  },
  {
    id: 'chat-branch-pager', name: 'ChatBranchPager', zh: '分支切换', group: '业务复合组件',
    description: '切换当前消息的回复分支，不足两个时隐藏。',
    props: [
      ['index', 'number', '必填', '从零开始的下标'],
      ['count', 'number', '必填', '分支总数'],
      ['onchange', '(index: number) => void', '必填', '切换分支'],
    ],
  },
  {
    id: 'chat-activity-disclosure', name: 'ChatActivityDisclosure', zh: '活动详情', group: '业务复合组件',
    description: '按需展开思考摘要或工具调用的参数与结果。',
    props: [
      ['variant', 'plain | bordered', 'plain', '无框行或带框卡片'],
      ['kind', 'reasoning | tool', '必填', '活动类型'],
      ['status', 'running | completed | failed | cancelled | missing', '必填', '运行状态'],
      ['open', 'boolean', 'false', '展开详情，可绑定'],
    ],
  },
  {
    id: 'chat-composer', name: 'ChatComposer', zh: '消息输入', group: '业务复合组件',
    description: '按 Enter 发送，Shift + Enter 换行。输入 @ 或 / 可选择候选项。',
    props: [
      ['variant', 'floating | embedded | hero', 'floating', '输入区外观'],
      ['value', 'string', '空字符串', '草稿，可绑定'],
      ['state', 'idle | streaming | disabled | readonly', 'idle', '交互状态'],
      ['ref', 'HTMLTextAreaElement | null', 'null', '输入元素，可绑定'],
      ['inputClass', 'string', '—', '编辑区样式'],
      ['sendDisabled', 'boolean', 'false', '禁用发送，保留编辑'],
      ['sendAction', 'Snippet', '—', '替换发送按钮，接收 disabled 和 send'],
      ['items', 'ChatSuggestion[]', '[]', '提及与命令候选项'],
      ['onsubmit', '(text: string) => void', '必填', '发送消息'],
    ],
  },
  {
    id: 'chat-attachment-tray', name: 'ChatAttachmentTray', zh: '消息附件', group: '业务复合组件',
    description: '展示文件、图片与上下文。上传和重试由调用方处理。',
    props: [['items', 'ChatAttachment[]', '必填', '附件与上传状态']],
  },
  {
    id: 'chat-response-status', name: 'ChatResponseStatus', zh: '回复状态', group: '业务复合组件',
    description: '播报生成进度，失败或中止后可重试。',
    props: [['state', 'thinking | calling | streaming | done | aborted | error', '必填', '当前阶段']],
  },
  {
    id: 'chat-stream-dock', name: 'ChatStreamDock', zh: '对话跟随', group: '业务复合组件',
    description: '上滚时保留阅读位置，点击提示回到最新消息。',
    props: [
      ['transcript', 'Snippet', '—', '内置滚动区内容'],
      ['pinned', 'boolean', 'true', '是否跟随尾部，可绑定'],
      ['hasNewActivity', 'boolean', 'false', '是否有新消息，可绑定'],
    ],
  },
  {
    id: 'markdown-split-editor', name: 'MarkdownSplitEditor', zh: '分栏编辑器', group: '业务复合组件',
    description: '编辑区内按 Ctrl / ⌘ + F 查找。预览默认显示纯文本，示例通过 SafeMarkdown 排版。',
    props: [
      ['value / onchange', 'string / (value: string) => void', '空 / —', '可绑定正文；仅用户编辑触发回调'],
      ['mode', 'split | edit | preview', 'split', '可绑定视图'],
      ['language', 'markdown | javascript | json | text', 'markdown', '编辑器语法'],
      ...editorSizeProps,
      ['readOnly', 'boolean', 'false', '只读仍可搜索'],
      ['preview', 'Snippet<[string]>', '纯文本', '接收原文，请使用安全渲染器'],
      ['labels / phrases', '对象', '中文', '工具栏与 CodeMirror 文案覆盖'],
    ],
  },
  {
    id: 'text-diff-viewer', name: 'TextDiffViewer', zh: '文本对比', group: '业务复合组件',
    description: '只读比较两个版本。折叠未改动的行后，点击折叠提示可展开上下文。',
    props: [
      ['original / modified', 'string', '必填', '旧版与新版正文'],
      ['mode', 'split | unified', 'split', '可绑定对比方式'],
      ['wrap / collapse', 'boolean', 'true / false', '可绑定自动换行与折叠'],
      ...editorSizeProps,
      ['leftTitle / rightTitle', 'string', '—', '并排列标题，统一模式合并为一行'],
      ['showStats', 'boolean', 'true', '统计新增和删除行数；编辑距离超过 2048 时省略'],
      ['labels / phrases', '对象', '中文', '工具栏与 CodeMirror 文案覆盖'],
    ],
  },
  {
    id: 'file-tree',
    name: 'FileTree',
    zh: '文件树',
    group: '外壳与布局',
    description:
      '按路径浏览文件。方向键移动或展开目录，Enter 或空格选择文件；可在行尾置顶，筛选后清空可恢复原展开状态。',
    props: [
      ['items', 'readonly FileTreeItem[]', '必填', '相对路径以 / 分隔，跳过空段、.、.. 和重复路径；置顶项移到根部'],
      ['selected / onselect', 'string / (path: string) => void', '—', '可绑定选中路径，回调接收原路径'],
      ['filter / onfilterchange', 'string / (value: string) => void', '空 / —', '可绑定筛选文本，不区分路径大小写'],
      ['showFilter', 'boolean | auto', 'auto', '自动模式在至少八项时显示'],
      ['defaultExpanded', 'boolean | readonly string[]', 'true', '全部展开、全部收起或指定展开目录路径'],
      ['header / footer', 'Snippet', '—', '树上方和下方的内容'],
      ['actions', 'Snippet<[FileTreeItem]>', '—', '文件行悬停或聚焦时显示操作'],
      ['ariaLabel / labels', 'string / 对象', '文件 / 中文', '树名称及筛选、空态、未保存、置顶文案'],
    ],
  },
  {
    id: 'step-wizard', name: 'StepWizard', zh: '步骤向导', group: '业务复合组件',
    description: '方向键移动焦点并跳过禁用项，按 Enter 请求切换。父组件可在校验通过后再更新步骤。',
    props: [
      ['steps', 'readonly WizardStep[]', '必填', 'label 和可选 status：pending、current、completed、error、disabled'],
      ['currentStep', 'number', '必填', '从零计数；决定唯一当前项'],
      ['onstepchange', '(index: number) => void', '必填', '请求切换，不自动修改当前项'],
      ['content / footer', 'Snippet<[number, WizardStep]>', '必填 / —', '当前面板和操作区'],
      ['ariaLabel / labels', 'string / 对象', '步骤 / 中文', '导航与状态读屏文案'],
    ],
  },
  {
    id: 'safe-markdown', name: 'SafeMarkdown', zh: '安全排版', group: '业务复合组件',
    description: '以结构化文本呈现 Markdown，空内容显示占位。',
    props: [
      ['markdown', 'string', '必填', '源文本'],
      ['emptyLabel', 'string', 'No\xa0content', '空态文案'],
    ],
  },
  {
    id: 'request-failure', name: 'RequestFailure', zh: '请求失败', group: '业务复合组件',
    description: '保留失败原因并提供原地重试入口。',
    props: [
      ['message', 'string', '必填', '错误说明'],
      ['retry', '()=>unknown', '—', '重试回调'],
      ['retrying', 'boolean', 'false', '正在重试'],
    ],
  },
  {
    id: 'status-indicator', name: 'StatusIndicator', zh: '状态指示', group: '业务复合组件',
    description: '用图形和文字同时提示状态，避免只依赖颜色。',
    props: [
      ['label', 'string', '必填', '状态文字'],
      ['tone', "'neutral'|'healthy'|'warning'|'error'", 'neutral', '状态语义'],
      ['shape', "'dot'|'bar'|'diamond'|'hollow'", '随语义', '覆盖默认字形'],
      ['pill', 'boolean', 'false', '显示浅底与柔和边框'],
      ['compact', 'boolean', 'false', '紧凑排版'],
    ],
  },
  {
    id: 'virtual-list', name: 'VirtualList', zh: '虚拟列表', group: '业务复合组件',
    description: '仅挂载可视区附近的行，按稳定键定位、测量和分组。需要 @tanstack/svelte-virtual。',
    props: [
      ['items', 'readonly T[]', '必填', '行数据'], ['itemKey', '(item) => string', '必填', '唯一稳定键'],
      ['scroller', 'HTMLElement', '必填', '外层滚动容器'], ['estimateSize', '(item, index) => number', '必填', '预计行高'],
      ['row', 'Snippet', '必填', '行内容'], ['endThreshold', 'number', '2', '贴底容差，负数禁用'],
    ],
  },
  {
    id: 'virtual-log', name: 'VirtualLog', zh: '虚拟日志', group: '业务复合组件',
    description: '默认跟随最新记录，上翻时保留阅读位置。外层须限定高度，需要 @tanstack/svelte-virtual。',
    props: [
      ['rows / rowKey', 'readonly T[] / function', '必填', '记录与唯一键'], ['label', 'string', '必填', '日志名称'],
      ['row / estimateSize', 'Snippet / function', '必填', '行内容与预计高度'], ['activityKey', 'unknown', '—', '新活动标识'],
      ['olderCursor / onolder', 'number|null / function', '—', '历史游标和异步加载回调'], ['labels', 'object', '英文', '加载、重试和跳转文案'],
    ],
  },
  {
    id: 'date-time-picker', name: 'DateTimePicker', zh: '日期时间选择', group: '业务复合组件',
    description: '支持键入和弹层选择本地日期与时间，确认后才提交弹层草稿。需要 @internationalized/date。',
    props: [
      ['id', 'string', '必填', '输入框标识'], ['value', 'string', '必填', '双向绑定，日期时间用 T 分隔'],
      ['type', "'date'|'time'|'datetime'", 'datetime', '输入类型'], ['seconds', 'boolean', 'false', '显示秒'],
      ['minuteStep', '1 | 15', '1', '选择器分钟步长'], ['locale / labels', 'string / object', 'en-US / 英文', '日历语言与文案'],
    ],
  },
  {
    id: 'date-time-range-picker', name: 'DateTimeRangePicker', zh: '日期时间范围选择', group: '业务复合组件',
    description: '在单月日历中选择起止日期，同日可拖动日照尺的两个指针。应用后提交，取消或点外部放弃草稿，清空立即生效。需要 @internationalized/date。',
    props: [
      ['id / placeholder', 'string', '必填 / labels.range', '触发器标识与空值提示'],
      ['start / end', 'string', '必填', '双向绑定本地 YYYY-MM-DDTHH:mm[:ss]，未设置时为空串'],
      ['seconds / minuteStep', 'boolean / 1 | 15', 'false / 1', '显示秒；分钟向下对齐，直接输入须满足步长'],
      ['presets', '({ label, hours } | { label, since })[]', '6 项', '相对小时或从 today / month 至今，空数组隐藏快捷轨'],
      ['min / max / maxRangeMs', 'string / string / number', '—', '本地时间上下界（含）与最大经过毫秒数'],
      ['locale / labels / weekStartsOn', 'string / object / 0…6', 'en-US / 英文 / 随区域', '日历、跨度、快捷项与错误文案'],
      ['required / disabled', 'boolean', 'false', '隐藏清空 / 禁用触发器'],
      ['portalTarget', 'HTMLElement', '—', '弹层挂载目标'],
    ],
  },
  {
    id: 'time-window-picker', name: 'TimeWindowPicker', zh: '时间窗口选择', group: '业务复合组件',
    description: '点击区间打开日历。选预设立即回到实时并关闭；选日期或拖动同日双指针后点应用。左右翻页平移一个窗口。需要 @internationalized/date。',
    props: [
      ['range', '{ live, startMs, endMs }', '必填', '双向绑定窗口，宿主按刷新节奏更新实时值'],
      ['presets', '{ label, durationMs }[]', '必填', '相对时长，必须符合步进和上下界'],
      ['seconds / minuteStep', 'boolean / 1 | 15', 'false / 1', '显示秒、分钟步进'],
      ['min / max / maxRangeMs', 'string / string / number', '—', '本地时间上下界（含）和最大跨度（毫秒）'],
      ['locale / labels / weekStartsOn', 'string / object / 0…6', 'en-US / 英文 / 随区域', '范围选择文案及 previous、next、live、returnLive'],
      ['id / disabled', 'string / boolean', '自动 / false', '触发器标识、禁用全部操作'],
      ['portalTarget / side', 'HTMLElement / top | bottom', 'body / bottom', '弹层挂载目标与首选方向'],
    ],
  },
  {
    id: 'time-window-controls', name: 'TimeWindowControls', zh: '时间窗口控制', group: '业务复合组件',
    description: '组合预设、前后翻页和时间范围按钮，由调用方决定如何更新窗口。',
    props: [
      ['presets', '{ value, label }[]', '必填', '时间选项'], ['value / selectedLabel', 'string', '必填', '当前值和显示名称'],
      ['startMs / endMs', 'number', '必填', '起止时间戳（毫秒）'], ['live', 'boolean', '必填', '显示实时状态'],
      ['onpreset / onolder / onnewer / onrange', 'function', '必填', '预设、移动与编辑回调'], ['labels', 'object', '英文', '按钮与实时文案'],
    ],
  },
  {
    id: 'stats-range', name: 'StatsRange', zh: '统计时间范围', group: '业务复合组件',
    description: '按刻钟对齐实时区间，支持切换预设、翻页和自定义范围。需要 @internationalized/date。',
    props: [
      ['range', '{ startMs, endMs, live }', '必填', '双向绑定窗口'], ['presets', '{ hours, label }[]', '6 小时至 1 年', '预设时长与名称'],
      ['labels', 'object', '英文', '包含窗口、弹窗与 picker 文案'],
    ],
  },
  {
    id: 'resource-toolbar', name: 'ResourceToolbar', zh: '资源工具栏', group: '业务复合组件',
    description: '按 / 聚焦搜索，以按钮组或可搜索的多选框筛选。窄屏改用底部面板。',
    props: [
      ['query', 'string', '空串', '双向绑定关键词'], ['filters', 'Record<string, string[]>', '{}', '双向绑定各组已选值'],
      ['groups', 'ResourceFilterGroup[]', '[]', '筛选条件'], ['table', 'DataTableController', '—', '关联表格实例'],
      ['labels', 'object', '英文', '搜索、筛选和表格操作文案'],
    ],
  },
  {
    id: 'resource-table-actions', name: 'ResourceTableActions', zh: '表格操作菜单', group: '业务复合组件',
    description: '复用 DataTable 实例的排序与列可见性，支持独立菜单或合并为视图菜单。',
    props: [
      ['controller', 'DataTableController | undefined', '必填', '表格实例'], ['columns', "'table'|'grid'|'compact'", '—', '列菜单布局'],
      ['unified', 'boolean', 'false', '合并菜单'], ['labels', 'ResourceTableLabels', '英文', '排序、视图和列名文案'],
    ],
  },
  {
    id: 'country-flag', name: 'CountryFlag', zh: '地区旗帜', group: '业务复合组件',
    description: '根据地区代码显示旗帜，未知代码使用回退展示。',
    props: [
      ['code', 'string|null|undefined', '必填', '地区代码'],
      ['class', 'string', '—', '附加样式'],
    ],
  },
  {
    id: 'simple-data-table', name: 'SimpleDataTable', zh: '简洁数据表', group: '业务复合组件',
    description: '使用行片段渲染列表，窄屏改用简短描述。',
    props: [
      ['label', 'string', '必填', '表格名称'],
      ['key', '(item:T)=>string', '必填', '行标识'],
      ['row', 'Snippet<[T]>', '必填', '数据行'],
      ['emptyLabel', 'string', 'No\xa0results', '空态提示'],
    ],
  },
  {
    id: 'preferences-toggle', name: 'PreferencesToggle', zh: '偏好切换', group: '业务复合组件',
    description: '在局部示例中切换语言和主题偏好。',
    props: [
      ['locale', 'string', '必填', '当前语言'],
      ['onToggleLocale', '()=>void', '必填', '切换语言'],
      ['mode', "'binary'|'tri-state'", 'binary', '主题切换模式'],
    ],
  },
  {
    id: 'secret-input', name: 'SecretInput', zh: '隐私输入', group: '业务复合组件',
    description: '切换文本可见性，重置标识变更时恢复遮挡。',
    props: [
      ['resetKey', 'unknown', '—', '重置显示状态'],
      ['showLabel', 'string', '—', '展开标签'],
      ['hideLabel', 'string', '—', '收起标签'],
    ],
  },
  {
    id: 'secret-textarea', name: 'SecretTextarea', zh: '多行隐私输入', group: '业务复合组件',
    description: '切换文本可见性，重置标识变更时恢复遮挡。',
    props: [
      ['resetKey', 'unknown', '—', '重置显示状态'],
      ['showLabel', 'string', '—', '展开标签'],
      ['hideLabel', 'string', '—', '收起标签'],
    ],
  },
  {
    id: 'form-section', name: 'FormSection', zh: '表单分组', group: '业务复合组件',
    description: '用标题为一组表单控件命名。',
    props: [
      ['title', 'string', '必填', '标题'],
      ['children', 'Snippet', '必填', '主体内容'],
    ],
  },
  {
    id: 'form-sheet', name: 'FormSheet', zh: '表单侧栏', group: '业务复合组件',
    description: '编辑草稿后尝试关闭侧栏，查看放弃修改提示。',
    props: [
      ['open', 'boolean', '必填', '显示侧栏'],
      ['title', 'string', '必填', '侧栏标题'],
      ['dirty', 'boolean', 'false', '有未保存修改'],
      ['children', 'Snippet', '必填', '主体内容'],
    ],
  },
  {
    id: 'confirm-dialog', name: 'ConfirmDialog', zh: '确认对话框', group: '业务复合组件',
    description: '在执行操作前说明影响并等待确认。',
    props: [
      ['open', 'boolean', 'false', '打开状态'],
      ['title', 'string', '必填', '标题'],
      ['description', 'string', '必填', '操作影响'],
      ['busy', 'boolean', 'false', '等待处理'],
    ],
  },
  {
    id: 'button', name: 'Button', zh: '按钮', group: '基础原语 · 操作与输入',
    description: '用主按钮提交修改，用轮廓与弱化按钮承载次要操作。', keywords: '操作 提交 CTA',
    props: [
      ['variant', 'ButtonVariant', 'default', '视觉层级'],
      ['size', 'ButtonSize', 'default', '按钮尺寸'],
      ['disabled', 'boolean', '—', '禁止交互'],
      ['href', 'string', 'undefined', '链接目标'],
    ],
  },
  {
    id: 'button-group', name: 'ButtonGroup', zh: '按钮组', group: '基础原语 · 操作与输入',
    description: '将相关操作合并为一组。',
    props: [
      ['orientation', "'horizontal'|'vertical'", 'horizontal', '排列方向'],
      ['children', 'Snippet', '—', '组内操作'],
    ],
  },
  {
    id: 'checkbox', name: 'Checkbox', zh: '复选框', group: '基础原语 · 操作与输入',
    description: '展示选中、部分选中与禁用状态。',
    props: [
      ['checked', 'boolean', 'false', '选中状态'],
      ['indeterminate', 'boolean', 'false', '部分选中'],
    ],
  },
  {
    id: 'switch', name: 'Switch', zh: '开关', group: '基础原语 · 操作与输入',
    description: '即时切换一个独立选项。',
    props: [
      ['checked', 'boolean', 'false', '选中状态'],
      ['size', "'sm'|'default'", 'default', '控件大小'],
    ],
  },
  {
    id: 'input', name: 'Input', zh: '输入框', group: '基础原语 · 操作与输入',
    description: '单行录入，支持错误提示与禁用状态。',
    props: [
      ['type', 'HTMLInputTypeAttribute', '—', '输入类型'],
      ['value', 'unknown', '—', '绑定内容'],
      ['disabled', 'boolean', '—', '透传禁用状态'],
    ],
  },
  {
    id: 'textarea', name: 'Textarea', zh: '多行文本框', group: '基础原语 · 操作与输入',
    description: '编辑备注并实时统计字符数。',
    props: [
      ['value', "HTMLTextareaAttributes['value']", '—', '绑定内容'],
      ['class', 'string', '—', '外观样式'],
    ],
  },
  {
    id: 'input-group', name: 'InputGroup', zh: '组合输入', group: '基础原语 · 操作与输入',
    description: '将单位固定在输入框尾部。',
    props: [
      ['class', 'string', '—', '自定义样式'],
      ['children', 'Snippet', '—', '子内容'],
    ],
  },
  {
    id: 'label', name: 'Label', zh: '标签', group: '基础原语 · 操作与输入',
    description: '点击文字即可聚焦关联字段。',
    props: [
      ['for', 'string', '—', '目标控件标识'],
      ['class', 'string', '—', '自定义样式'],
    ],
  },
  {
    id: 'field', name: 'Field', zh: '字段', group: '基础原语 · 操作与输入',
    description: '组织标签、输入与错误反馈。使用 Field.Help 时需外层 Tooltip.Provider。',
    props: [
      ['orientation', 'FieldOrientation', 'vertical', '布局方向'],
      ['size', 'FieldSize', '—', '字段尺寸'],
    ],
  },
  {
    id: 'otp-input', name: 'OtpInput', zh: '验证码输入', group: '基础原语 · 操作与输入',
    description: '按位输入数字，粘贴时自动分配。', keywords: 'OTP 一次性',
    props: [
      ['class', 'string', '—', '输入组样式，默认最大宽度 max-w-xs'],
      ['length', 'number', '6', '字符数'],
      ['value', 'string', '空字符串', '输入内容'],
      ['invalid', 'boolean', '—', '无效状态'],
    ],
  },
  {
    id: 'radio-group', name: 'RadioGroup', zh: '单选组', group: '基础原语 · 操作与输入',
    description: '用方向键在互斥选项间移动。',
    props: [
      ['value', 'string', '空字符串', '当前选中值'],
      ['variant', "'default'|'segmented'", 'default', '布局样式'],
    ],
  },
  {
    id: 'segmented-control', name: 'SegmentedControl', zh: '分段控件', group: '基础原语 · 操作与输入',
    description: '在少量可见选项之间切换，选中值由外部控制。',
    props: [
      ['value', 'T', '必填', '当前选项'],
      ['options', 'readonly\xa0SegmentedControlOption<T>[]', '必填', '可选项'],
      ['onValueChange', '(value:T)=>void', '必填', '更新回调'],
    ],
  },
  {
    id: 'select', name: 'Select', zh: '选择器', group: '基础原语 · 操作与输入',
    description: '通过键盘或指针从下拉列表选择站点。', keywords: '下拉',
    props: [
      ['open', 'boolean', 'false', '打开状态'],
      ['type', "'single'|'multiple'", '必填', '选择模式'],
      ['value', 'string|string[]', '—', '选中值'],
    ],
  },
  {
    id: 'slider', name: 'Slider', zh: '滑杆', group: '基础原语 · 操作与输入',
    description: '细调数值或按步长选择离散档位。',
    props: [
      ['value', 'number', '0', '当前值'],
      ['min', 'number', '0', '下界'],
      ['max', 'number', '100', '上界'],
      ['onValueChange', '(value: number) => void', '—', '数值变化回调'],
      ['onValueCommit', '(value: number) => void', '—', '确认数值回调'],
      ['step', 'number', '1', '步长'],
    ],
  },
  {
    id: 'toggle', name: 'Toggle', zh: '切换按钮', group: '基础原语 · 操作与输入',
    description: '再次按下按钮即可取消激活。',
    props: [
      ['pressed', 'boolean', 'false', '按下状态'],
      ['variant', 'ToggleVariant', 'default', '按钮外观'],
    ],
  },
  {
    id: 'toggle-group', name: 'ToggleGroup', zh: '切换组', group: '基础原语 · 操作与输入',
    description: '并排切换多个可组合的格式选项。',
    props: [
      ['type', "'single'|'multiple'", '必填', '选择模式'],
      ['spacing', 'number', '0', '间距'],
      ['value', 'string|string[]', '—', '当前选择'],
    ],
  },
  {
    id: 'calendar', name: 'Calendar', zh: '日历', group: '基础原语 · 操作与输入',
    description: '选择单个日期，使用方向键移动焦点。',
    props: [
      ['locale', 'string', 'en-US', '日期语言'],
      ['weekdayFormat', "Intl.DateTimeFormatOptions['weekday']", 'short', '星期格式'],
    ],
  },
  {
    id: 'dialog', name: 'Dialog', zh: '对话框', group: '基础原语 · 弹层与浮窗',
    description: '点击触发器打开对话框，按 Escape 返回。',
    props: [
      ['open', 'boolean', 'false', '打开状态'],
      ['onOpenChange', '(open:boolean)=>void', '—', '状态变更回调'],
    ],
  },
  {
    id: 'sheet', name: 'Sheet', zh: '侧滑面板', group: '基础原语 · 弹层与浮窗',
    description: '点击触发器打开侧滑面板，按 Escape 返回。',
    props: [
      ['open', 'boolean', 'false', '打开状态'],
      ['onOpenChange', '(open:boolean)=>void', '—', '状态变更回调'],
    ],
  },
  {
    id: 'alert-dialog', name: 'AlertDialog', zh: '警示对话框', group: '基础原语 · 弹层与浮窗',
    description: '点击触发器打开警示对话框，按 Escape 返回。',
    props: [
      ['open', 'boolean', 'false', '打开状态'],
      ['onOpenChange', '(open:boolean)=>void', '—', '状态变更回调'],
    ],
  },
  {
    id: 'command', name: 'Command', zh: '命令面板', group: '基础原语 · 弹层与浮窗',
    description: '按关键词过滤操作，再按方向键选择、回车执行。', keywords: '搜索 快捷键',
    props: [
      ['value', 'string', '空字符串', '当前选中值'],
      ['api', 'CommandRootApi|null', 'null', '命令控制接口'],
    ],
  },
  {
    id: 'dropdown-menu', name: 'DropdownMenu', zh: '下拉菜单', group: '基础原语 · 弹层与浮窗',
    description: '将次要操作收纳到菜单，选择后更新当前视图。',
    props: [
      ['open', 'boolean', 'false', '打开状态'],
      ['onOpenChange', '(open:boolean)=>void', '—', '菜单显隐回调'],
    ],
  },
  {
    id: 'popover', name: 'Popover', zh: '浮层', group: '基础原语 · 弹层与浮窗',
    description: '贴近触发点展开简短的补充说明。',
    props: [
      ['open', 'boolean', 'false', '打开状态'],
      ['onOpenChange', '(open:boolean)=>void', '—', '显隐回调'],
    ],
  },
  {
    id: 'tooltip', name: 'Tooltip', zh: '工具提示', group: '基础原语 · 弹层与浮窗',
    description: '悬停或键盘聚焦触发器时显示说明。',
    props: [
      ['open', 'boolean', 'false', '打开状态'],
      ['onOpenChange', '(open:boolean)=>void', '—', '显隐回调'],
    ],
  },
  {
    id: 'sonner', name: 'Toaster', zh: '轻提示', group: '基础原语 · 弹层与浮窗',
    description: '在页面顶部反馈操作结果。', keywords: 'Sonner toast',
    props: [
      ['theme', "SonnerProps['theme']", '跟随根元素 dark 类', '显式传入时优先使用'],
      ['position', "SonnerProps['position']", 'top-center', '提示位置'],
    ],
  },
  {
    id: 'alert', name: 'Alert', zh: '提示条', group: '基础原语 · 数据与反馈',
    description: '用标题和说明解释当前状态。',
    props: [
      ['variant', 'AlertVariant', 'default', '提示语义'],
      ['class', 'string', '—', '外观样式'],
    ],
  },
  {
    id: 'badge', name: 'Badge', zh: '徽章', group: '基础原语 · 数据与反馈',
    description: '用紧凑的文字标明状态或分类。',
    props: [
      ['variant', 'BadgeVariant', 'default', '状态语义'],
      ['size', 'BadgeSize', 'default', '徽章尺寸'],
    ],
  },
  {
    id: 'empty', name: 'Empty', zh: '空状态', group: '基础原语 · 数据与反馈',
    description: '没有匹配结果时提示下一步操作。',
    props: [
      ['class', 'string', '—', '自定义样式'],
      ['children', 'Snippet', '—', '子内容'],
    ],
  },
  {
    id: 'marker', name: 'Marker', zh: '标记', group: '基础原语 · 数据与反馈',
    description: '用图标标注一条辅助说明。',
    props: [
      ['variant', 'MarkerVariant', 'default', '标记样式'],
      ['class', 'string', '—', '自定义样式'],
    ],
  },
  {
    id: 'progress', name: 'Progress', zh: '进度条', group: '基础原语 · 数据与反馈',
    description: '通过数值与上限表明完成比例。',
    props: [
      ['max', 'number', '100', '上限'],
      ['value', 'number|null', '—', '当前进度'],
    ],
  },
  {
    id: 'skeleton', name: 'Skeleton', zh: '骨架屏', group: '基础原语 · 数据与反馈',
    description: '为加载中的内容预留与最终布局相近的空间。',
    props: [
      ['class', 'string', '—', '尺寸和外观'],
      ['ref', 'HTMLDivElement|null', 'null', '元素引用'],
    ],
  },
  {
    id: 'spinner', name: 'Spinner', zh: '加载指示', group: '基础原语 · 数据与反馈',
    description: '为读屏用户提供明确的加载说明。',
    props: [
      ['label', 'string', 'Loading', '加载说明'],
      ['role', 'AriaRole', 'status', '无障碍角色'],
    ],
  },
  {
    id: 'table', name: 'Table', zh: '基础表格', group: '基础原语 · 数据与反馈',
    description: '用表头和数据行展示静态记录。',
    props: [
      ['class', 'string', '—', '自定义样式'],
      ['children', 'Snippet', '—', '子内容'],
    ],
  },
  {
    id: 'data-table', name: 'DataTable', zh: '数据表格', group: '基础原语 · 数据与反馈',
    description: '用列定义映射记录，点击列标题更改排序。', keywords: 'TanStack',
    props: [
      ['data', 'TData[]', '必填', '数据记录'],
      ['columns', 'DataTableColumn<TData>[]', '必填', '列定义'],
      ['stripedRows', 'boolean', 'false', '交替行底色'],
    ],
  },
  {
    id: 'accordion', name: 'Accordion', zh: '手风琴', group: '基础原语 · 导航与容器',
    description: '展开一项说明时收起其他项。',
    props: [
      ['type', "'single'|'multiple'", '必填', '展开模式'],
      ['value', 'string|string[]', '—', '展开项'],
    ],
  },
  {
    id: 'breadcrumb', name: 'Breadcrumb', zh: '面包屑', group: '基础原语 · 导航与容器',
    description: '显示当前层级与返回上级的路径。',
    props: [
      ['class', 'string', '—', '自定义样式'],
      ['children', 'Snippet', '—', '子内容'],
    ],
  },
  {
    id: 'card', name: 'Card', zh: '卡片', group: '基础原语 · 导航与容器',
    description: '将一组关联内容放在同一表面。',
    props: [
      ['size', "'default'|'sm'", 'default', '内部间距'],
      ['children', 'Snippet', '—', '卡片内容'],
    ],
  },
  {
    id: 'collapsible', name: 'Collapsible', zh: '折叠区', group: '基础原语 · 导航与容器',
    description: '按需展开次要信息。',
    props: [
      ['open', 'boolean', 'false', '打开状态'],
      ['onOpenChange', '(open:boolean)=>void', '—', '显隐回调'],
    ],
  },
  {
    id: 'item', name: 'Item', zh: '列表项', group: '基础原语 · 导航与容器',
    description: '将标题与补充信息配对显示。',
    props: [
      ['variant', 'ItemVariant', '—', '条目外观'],
      ['size', 'ItemSize', '—', '条目尺寸'],
    ],
  },
  {
    id: 'pagination', name: 'Pagination', zh: '分页', group: '基础原语 · 导航与容器',
    description: '切换页码并自动禁用越界操作。',
    props: [
      ['count', 'number', '0', '总条目数'],
      ['perPage', 'number', '10', '每页条数'],
      ['page', 'number', '1', '当前页'],
      ['label', 'string', 'Previous / Next', 'PrevButton、NextButton 按钮文本'],
      ['ariaLabel', 'string', 'label', 'PrevButton、NextButton 无障碍名称'],
      ['label', 'string', '—', 'Ellipsis 读屏提示'],
    ],
  },
  {
    id: 'scroll-area', name: 'ScrollArea', zh: '滚动区域', group: '基础原语 · 导航与容器',
    description: '将长列表限制在固定高度内。',
    props: [
      ['orientation', "'vertical'|'horizontal'|'both'", 'vertical', '滚动方向'],
      ['scrollbarYClasses', 'string', '空字符串', '纵向滚动条样式'],
    ],
  },
  {
    id: 'scroll-area-scrollbar', name: 'ScrollAreaScrollbar', zh: '滚动条', group: '基础原语 · 导航与容器',
    description: '在 Bits UI 滚动容器内单独控制滚动条方向。',
    props: [
      ['orientation', "'vertical'|'horizontal'", 'vertical', '滚动方向'],
      ['class', 'string', '—', '外观样式'],
    ],
  },
  {
    id: 'separator', name: 'Separator', zh: '分隔线', group: '基础原语 · 导航与容器',
    description: '在相邻区域之间建立轻量视觉分隔。',
    props: [
      ['orientation', "'horizontal'|'vertical'", 'horizontal', '分隔方向'],
      ['class', 'string', '—', '样式'],
    ],
  },
  {
    id: 'sidebar', name: 'Sidebar', zh: '侧栏', group: '基础原语 · 导航与容器',
    description: '在独立视口中查看侧栏伸缩行为。',
    props: [
      ['label', 'string', 'Toggle Sidebar', 'Trigger 与 Rail 的无障碍名称'],
      ['width', 'string', '70%', 'MenuSkeleton 文本宽度上限'],
      ['title', 'string', '必填', '侧栏名称'],
      ['side', "'left'|'right'", 'left', '放置方向'],
      ['collapsible', "'offcanvas'|'icon'|'none'", 'offcanvas', '收起方式'],
    ],
  },
  {
    id: 'tabs', name: 'Tabs', zh: '选项卡', group: '基础原语 · 导航与容器',
    description: '在不改变地址的情况下切换局部内容。',
    props: [
      ['value', 'string', '空字符串', '当前选中值'],
      ['orientation', "'horizontal'|'vertical'", 'horizontal', '方向键导航方向'],
    ],
  },
]
