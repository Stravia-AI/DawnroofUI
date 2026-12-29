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

export const entries: Entry[] = [
  {
    id: 'app-shell', name: 'AppShell', zh: '应用外壳', group: '外壳与布局',
    description: '在桌面折叠侧栏，在窄屏打开抽屉。可用 Ctrl+B 切换。',
    props: [
      ['sidebar', 'Snippet<[boolean]>', '必填', '接收折叠状态'],
      ['collapsed', 'boolean', 'false', '桌面侧栏收起'],
      ['drawerOpen', 'boolean', 'false', '移动抽屉展开'],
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
      ['secret', 'string', '必填', '设置文本'],
      ['autoSubmit', 'boolean', 'true', '填满后提交'],
      ['onSubmit', '(code:string)=>unknown', '必填', '提交回调'],
    ],
  },
  {
    id: 'recovery-codes-stub', name: 'RecoveryCodesStub', zh: '恢复码存根', group: '品牌与认证',
    description: '对比短码与长码的排版，并确认保存。',
    props: [
      ['codes', 'readonly\xa0string[]', '必填', '码列表'],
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
]
