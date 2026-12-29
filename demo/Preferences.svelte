<script lang="ts">
import ChevronRight from '@lucide/svelte/icons/chevron-right'
import {
  FormControlRow, PageHeader, RoutePage, RouteTabs, SettingRow, SettingsSection, TechnicalValue, provideSettingsSections,
  SettingsWorkbench, SettingsLedger, SettingsTile, SwitchMatrix, type SettingsSearchResult,
} from '../src'
import EditorActions from '../src/components/editor-actions.svelte'
import { Button } from '../src/ui/button'
import * as Collapsible from '../src/ui/collapsible'
import { SegmentedControl } from '../src/ui/segmented-control'
import { Switch } from '../src/ui/switch'
import * as Select from '../src/ui/select'
import { Textarea } from '../src/ui/textarea'

const modes = [
  { value: 'ledger', label: '檐影分格 Ledger' },
  { value: 'workbench', label: '搜索分区聚焦' },
  { value: 'split', label: '双栏卡片' },
  { value: 'card', label: '分组卡片' },
  { value: 'single', label: '单列精修' },
] as const
let mode = $state<(typeof modes)[number]['value']>('ledger')
const legacy = $derived(mode !== 'ledger' && mode !== 'workbench')
const sections = provideSettingsSections()
const categories = $derived(Array.from(sections, ([id, section]) => ({ id, label: section.title, href: `#${id}` })))
let current = $state('layout')
let inset = $state(false)
let reveal = $state(false)
let locationVisible = $state(true)
let period = $state('7 天')
const cluster = 'east-gateway-01'
const options = [
  { id: 'merge', label: '告警合并' }, { id: 'timeout', label: '上游超时', severe: true },
  { id: 'offline', label: '线路中断', severe: true }, { id: 'cache', label: '缓存失效' },
  { id: 'queue', label: '队列积压', severe: true }, { id: 'recovery', label: '节点恢复' },
]
let alerts = $state(options.map((item, i) => ({ ...item, checked: i < 3 })))
const enabled = $derived(alerts.filter(item => item.checked).length)
let saved = $state('')
let draft = $state('')
let copyFailed = $state(false)
const edits = $derived({
  dirty: draft !== saved,
  onsave: () => saved = draft,
  onundo: () => draft = saved,
})

const directory = [
  { id: 'layout', label: '界面布局', description: '调整列表显示与设置行间距，开关即时生效。' },
  { id: 'record', label: '日志采集', description: '到期后自动清理历史日志。' },
  { id: 'alerts', label: '异常通知', description: '选择需要通知值班人员的事件。' },
  { id: 'notes', label: '值班交接', description: '保存后更新交接记录。' },
]
let active = $state('layout')
let query = $state('')
const navigation = $derived(directory.map(section => ({
  ...section, badge: section.id === 'alerts' ? `${enabled} / ${alerts.length}` : undefined,
})))
const category = $derived(directory.find(item => item.id === active)!)
const results: SettingsSearchResult[] = [
  { sectionId: 'layout', id: 'inset', label: '行内缩进' },
  { sectionId: 'layout', id: 'reveal', label: '模拟粗指针热区透视' },
  { sectionId: 'layout', id: 'location', label: '显示节点位置' },
  { sectionId: 'record', id: 'retention', label: '保存时长', keywords: ['保留', '过期'] },
  { sectionId: 'record', id: 'cluster', label: '当前集群', description: cluster },
  { sectionId: 'record', id: 'scope', label: '采集范围' },
  ...options.map(({ id, label }) => ({ sectionId: 'alerts', id, label })),
  { sectionId: 'notes', id: 'handover', label: '交接说明' },
].map(item => ({ ...item, sectionLabel: directory.find(section => section.id === item.sectionId)?.label }))

function changeAlert(id: string, checked: boolean) {
  const item = alerts.find(item => item.id === id)
  if (item) item.checked = checked
}

// 锚点跳转只改变主区一次；滚动监听只读位置，不反向调用跳转。
let jumping = false
function jump(id: string) {
  const heading = sections.get(id)?.heading
  if (!heading) return
  current = id
  jumping = true
  heading.focus({ preventScroll: true })
  heading.closest('section')?.scrollIntoView({ block: 'start', behavior: 'instant' })
  requestAnimationFrame(() => { jumping = false })
}

function trackSections(column: HTMLElement) {
  const main = column.closest('main')!
  function sync() {
    if (jumping) return
    // 在短页尾部让判定线逐渐靠近视口中部，避免末尾区段无法滚到吸顶栏下方。
    const remaining = main.scrollHeight - main.clientHeight - main.scrollTop
    const line = main.getBoundingClientRect().top + Math.max(64, main.clientHeight * 0.4 - remaining)
    let active = 'layout'
    for (const [id, { heading }] of sections) {
      if (heading.getBoundingClientRect().top > line) break
      active = id
    }
    current = active
  }
  main.addEventListener('scroll', sync, { passive: true })
  return () => main.removeEventListener('scroll', sync)
}
</script>

{#snippet layoutRows()}
  {#if mode === 'single' || mode === 'workbench'}
    <SettingRow title="行内缩进" description="为嵌套标题和设置行两侧增加一个字号的留白。">
      <Switch aria-label="行内缩进" bind:checked={inset} />
    </SettingRow>
  {/if}
  <SettingRow title="模拟粗指针热区透视" hint="虚线为触摸时的点击范围，控件本身尺寸不变。" hintLabel="热区说明">
    <Switch aria-label="模拟粗指针热区透视" bind:checked={reveal} />
  </SettingRow>
  <SettingsSection id="display" title="列表显示">
    <SettingRow title="显示节点位置"><Switch name="showLocation" aria-label="显示节点位置" bind:checked={locationVisible} /></SettingRow>
  </SettingsSection>
{/snippet}

{#snippet recordRows()}
  <SettingRow title="保存时长" layout={legacy ? 'auto' : 'inline'}>
    <Select.Root type="single" bind:value={period}>
      <Select.Trigger aria-label="保存时长" class="min-w-36">{period}</Select.Trigger>
      <Select.Content>{#each ['7 天', '14 天', '30 天'] as value}<Select.Item {value} label={value}>{value}</Select.Item>{/each}</Select.Content>
    </Select.Root>
  </SettingRow>
  <SettingRow title="当前集群" layout="inline">
    <TechnicalValue value={cluster} class="text-muted-foreground" copyable copyLabel="复制集群名称" copiedLabel="已复制"
      onCopied={() => copyFailed = false} onCopyError={() => copyFailed = true} />
  </SettingRow>
  {#if copyFailed}<p role="status" class="text-xs text-destructive">复制失败，请手动选择集群名称。</p>{/if}
  <Collapsible.Root class="border-t border-border/60">
    <Collapsible.Trigger type="button" class="group flex min-h-12.5 w-full items-center justify-between gap-2 px-(--settings-row-inset,0px) text-sm font-medium hover:bg-muted/35">
      采集范围<ChevronRight class="size-4 text-muted-foreground motion-safe:transition-transform group-data-open:rotate-90" />
    </Collapsible.Trigger>
    <Collapsible.Content class="px-(--settings-row-inset,0px) pb-4 text-sm text-muted-foreground">
      记录请求耗时、节点位置与事件类型，不记录请求正文。
    </Collapsible.Content>
  </Collapsible.Root>
{/snippet}

{#snippet handover()}
  <Textarea id="handover" aria-label="交接说明" bind:value={draft} onfocus={() => current = 'notes'} class="min-h-24 resize-none" placeholder="下一班需要关注哪些节点？" />
{/snippet}

<RoutePage variant="settings" tabbed={legacy} style={mode === 'single' || mode === 'card' ? undefined : '--route-column-width: 68rem'}>
  <PageHeader title="系统设置">
    {#snippet actions()}
      <div class="modes min-w-0 overflow-x-auto">
        <SegmentedControl ariaLabel="设置布局" options={modes} value={mode} class="w-max max-w-none flex-nowrap"
          onValueChange={(value) => { mode = value; current = 'layout' }} />
      </div>
    {/snippet}
  </PageHeader>
  {#if mode === 'ledger'}
    <SettingsLedger summary={[
      { label: '当前集群', value: cluster, mono: true }, { label: '在线节点', value: '6 节点', tone: 'success', toneLabel: '在线' },
      { label: '日志保留', value: period }, { label: '已开告警', value: `${enabled} / ${alerts.length}` },
    ]}>
      <SettingsTile title="异常通知" span="wide">
        {#snippet actions()}
          <Button type="button" variant="ghost" size="sm" onclick={() => alerts.forEach(item => item.checked = true)}>全开</Button>
          <Button type="button" variant="outline" size="sm" onclick={() => alerts.forEach(item => item.checked = !!item.severe)}>仅严重</Button>
        {/snippet}
        <SwitchMatrix ariaLabel="异常通知" items={alerts} onchange={changeAlert} />
      </SettingsTile>
      <SettingsTile title="日志采集" span="narrow">{@render recordRows()}</SettingsTile>
      <SettingsTile title="值班交接" {...edits}>{@render handover()}</SettingsTile>
    </SettingsLedger>
  {:else if mode === 'workbench'}
    <SettingsWorkbench sections={navigation} bind:active bind:query {results}>
      {#snippet renderResult(item)}
        {@const alert = alerts.find(option => option.id === item.id)}
        <SettingRow title={item.label} description={item.sectionLabel} layout="inline">
          {#if alert}
            <Switch aria-label={item.label} bind:checked={alert.checked} />
          {:else}
            <Button type="button" variant="ghost" size="sm" onclick={() => { active = item.sectionId; query = '' }}>前往<ChevronRight /></Button>
          {/if}
        </SettingRow>
      {/snippet}
      {#if active === 'layout'}
        <div class="settings-column" class:reveal style:--settings-row-inset={inset ? '1rem' : '0px'}>
          <SettingsSection id="layout" title={category.label}>
            {#snippet action()}<p class="summary">开关即时生效</p>{/snippet}
            {@render layoutRows()}
          </SettingsSection>
        </div>
      {:else if active === 'notes'}
        <SettingsTile title={category.label} {...edits}>{@render handover()}</SettingsTile>
      {:else}
        <SettingsSection id={active} title={category.label}>
          {#snippet action()}<p class="summary">{category.description}</p>{/snippet}
          {#if active === 'record'}{@render recordRows()}{:else}
            {#each alerts as alert (alert.id)}
              <SettingRow title={alert.label}><Switch aria-label={alert.label} bind:checked={alert.checked} /></SettingRow>
            {/each}
          {/if}
        </SettingsSection>
      {/if}
    </SettingsWorkbench>
  {:else}
    <RouteTabs sticky items={categories} {current} ariaLabel="设置分类" onnavigate={(item, event) => {
      event.preventDefault()
      jump(item.id)
    }} />
    <div class="settings-column" data-mode={mode} class:reveal class:clean={!edits.dirty} {@attach trackSections}
      style:--settings-row-inset={mode !== 'single' || inset ? '1rem' : '0px'}>
      <SettingsSection id="layout" title="界面布局">
        {#snippet action()}<p class="summary">开关即时生效</p>{/snippet}
        {@render layoutRows()}
      </SettingsSection>
      <SettingsSection id="record" title="日志采集">
        {#snippet action()}<p class="summary">到期后自动清理历史日志</p>{/snippet}
        {@render recordRows()}
      </SettingsSection>
      <SettingsSection id="alerts" title="异常通知">
        {#snippet action()}<p class="summary">选择需要通知值班人员的事件</p>{/snippet}
        {#each alerts as alert (alert.id)}
          <SettingRow title={alert.label}><Switch aria-label={alert.label} bind:checked={alert.checked} /></SettingRow>
        {/each}
      </SettingsSection>
      <SettingsSection id="notes" title="值班交接">
        {#snippet action()}<p class="summary">保存后更新交接记录</p>{/snippet}
        <FormControlRow label="交接说明" labelFor="handover">{@render handover()}</FormControlRow>
      </SettingsSection>
    </div>
    {#if edits.dirty}
      <EditorActions>
        <span role="status" class="mr-auto text-sm text-muted-foreground">交接说明未保存</span>
        <Button type="button" variant="ghost" onclick={edits.onundo}>撤销</Button>
        <Button type="button" onclick={edits.onsave}>保存</Button>
      </EditorActions>
    {/if}
  {/if}
</RoutePage>

<style>
.modes { scrollbar-width: none; overscroll-behavior-x: contain; }
.modes::-webkit-scrollbar { display: none; }
/* 首次输入前留出操作栏的位置，避免吸底后挡住文本框末行。 */
.clean { margin-bottom: 4rem; }
.summary { font-size: .75rem; line-height: 1.5; color: var(--muted-foreground); }
.settings-column :global(h3) { font-size: .75rem; font-weight: 500; color: var(--muted-foreground); }
.settings-column :global(#display) { margin-top: .5rem; }
.settings-column :global([data-slot='field-hint']:not(:hover)) { color: var(--muted-foreground); }
.settings-column:is([data-mode='card'], [data-mode='split']) { gap: 2rem; }
.settings-column:is([data-mode='card'], [data-mode='split']) > :global(section) {
  border-radius: var(--radius-xl);
  background: var(--card);
  box-shadow: var(--elevation-card);
}
.settings-column:is([data-mode='card'], [data-mode='split']) > :global(section > div:first-child) {
  padding: 1rem 1rem .75rem;
  margin-bottom: 0;
}
@media (min-width: 48rem) {
  .settings-column[data-mode='split'] > :global(section) {
    display: grid;
    grid-template-columns: 32% minmax(0, 1fr);
    background: none;
    box-shadow: none;
  }
  .settings-column[data-mode='split'] > :global(section > div:first-child) {
    align-self: start;
    align-items: flex-start;
    flex-direction: column;
    padding: .75rem 1.5rem 0 0;
  }
  .settings-column[data-mode='split'] :global([data-slot='settings-section-panel']) {
    border: 0;
    border-radius: var(--radius-xl);
    background: var(--card);
    box-shadow: var(--elevation-card);
  }
}
.reveal :global(.dawnroof-hit)::after {
  content: ''; position: absolute; inset: 50% auto auto 50%; transform: translate(-50%, -50%);
  width: 44px; height: 44px; border: 1px dashed var(--brand); background: var(--brand-soft);
}
</style>
