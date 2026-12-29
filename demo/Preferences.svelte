<script lang="ts">
import ChevronRight from '@lucide/svelte/icons/chevron-right'
import { FormControlRow, PageHeader, RoutePage, RouteTabs, SettingRow, SettingsSection, TechnicalValue, provideSettingsSections } from '../src'
import EditorActions from '../src/components/editor-actions.svelte'
import { Button } from '../src/ui/button'
import * as Collapsible from '../src/ui/collapsible'
import { SegmentedControl } from '../src/ui/segmented-control'
import { Switch } from '../src/ui/switch'
import * as Select from '../src/ui/select'
import { Textarea } from '../src/ui/textarea'

const modes = [
  { value: 'single', label: '单列精修' },
  { value: 'card', label: '分组卡片' },
  { value: 'split', label: '双栏卡片' },
] as const
let mode = $state<(typeof modes)[number]['value']>('single')
const sections = provideSettingsSections()
const categories = $derived(Array.from(sections, ([id, section]) => ({ id, label: section.title, href: `#${id}` })))
let current = $state('layout')
let inset = $state(false)
let reveal = $state(false)
let period = $state('7 天')
const options = ['告警合并', '上游超时', '线路中断', '缓存失效', '队列积压', '节点恢复']
let saved = $state('')
let draft = $state('')
let copyFailed = $state(false)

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

<RoutePage variant="settings" tabbed style={mode === 'split' ? '--route-column-width: 68rem' : undefined}>
  <PageHeader title="系统设置">
    {#snippet actions()}
      <SegmentedControl ariaLabel="设置布局" options={modes} value={mode} onValueChange={(value) => mode = value} />
    {/snippet}
  </PageHeader>
  <RouteTabs sticky items={categories} {current} ariaLabel="设置分类" onnavigate={(item, event) => {
    event.preventDefault()
    jump(item.id)
  }} />
  <div class="settings-column" data-mode={mode} class:reveal class:clean={draft === saved} {@attach trackSections}
    style:--settings-row-inset={mode !== 'single' || inset ? '1rem' : '0px'}>
    <SettingsSection id="layout" title="界面布局">
      {#snippet action()}<p class="summary">开关即时生效</p>{/snippet}
      {#if mode === 'single'}
        <SettingRow title="行内缩进" description="为嵌套标题和设置行两侧增加一个字号的留白。">
          <Switch aria-label="行内缩进" bind:checked={inset} />
        </SettingRow>
      {/if}
      <SettingRow title="模拟粗指针热区透视" hint="虚线为触摸时的点击范围，控件本身尺寸不变。" hintLabel="热区说明">
        <Switch aria-label="模拟粗指针热区透视" bind:checked={reveal} />
      </SettingRow>
      <SettingsSection id="display" title="列表显示">
        <SettingRow title="显示节点位置"><Switch name="showLocation" aria-label="显示节点位置" checked /></SettingRow>
      </SettingsSection>
    </SettingsSection>
    <SettingsSection id="record" title="日志采集">
      {#snippet action()}<p class="summary">到期后自动清理历史日志</p>{/snippet}
      <SettingRow title="保存时长">
        <Select.Root type="single" bind:value={period}>
          <Select.Trigger aria-label="保存时长" class="min-w-36">{period}</Select.Trigger>
          <Select.Content>{#each ['7 天', '14 天', '30 天'] as value}<Select.Item {value} label={value}>{value}</Select.Item>{/each}</Select.Content>
        </Select.Root>
      </SettingRow>
      <SettingRow title="当前集群" layout="inline">
        <TechnicalValue value="east-gateway-01" class="text-muted-foreground" copyable copyLabel="复制集群名称" copiedLabel="已复制"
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
    </SettingsSection>
    <SettingsSection id="alerts" title="异常通知">
      {#snippet action()}<p class="summary">选择需要通知值班人员的事件</p>{/snippet}
      {#each options as option, i}
        <SettingRow title={option}><Switch aria-label={option} checked={i < 3} /></SettingRow>
      {/each}
    </SettingsSection>
    <SettingsSection id="notes" title="值班交接">
      {#snippet action()}<p class="summary">保存后更新交接记录</p>{/snippet}
      <FormControlRow label="交接说明" labelFor="handover">
        <Textarea id="handover" bind:value={draft} onfocus={() => current = 'notes'} class="min-h-24 resize-none" placeholder="下一班需要关注哪些节点？" />
      </FormControlRow>
    </SettingsSection>
  </div>
  {#if draft !== saved}
    <EditorActions>
      <span role="status" class="mr-auto text-sm text-muted-foreground">交接说明未保存</span>
      <Button type="button" variant="ghost" onclick={() => draft = saved}>撤销</Button>
      <Button type="button" onclick={() => saved = draft}>保存</Button>
    </EditorActions>
  {/if}
</RoutePage>

<style>
/* 首次输入前留出操作栏的位置，避免吸底后挡住文本框末行。 */
.clean { margin-bottom: 4rem; }
.summary { font-size: .75rem; line-height: 1.5; color: var(--muted-foreground); }
.settings-column :global(h3) { font-size: .75rem; font-weight: 500; color: var(--muted-foreground); }
.settings-column :global(#display) { margin-top: .5rem; }
.settings-column :global([data-slot='field-hint']:not(:hover)) { color: var(--muted-foreground); }
.settings-column:not([data-mode='single']) { gap: 2rem; }
.settings-column:not([data-mode='single']) > :global(section) {
  border-radius: var(--radius-xl);
  background: var(--card);
  box-shadow: var(--elevation-card);
}
.settings-column:not([data-mode='single']) > :global(section > div:first-child) {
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
