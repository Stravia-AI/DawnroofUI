<script lang="ts">
import { FormControlRow, PageHeader, RoutePage, RouteTabs, SettingRow, SettingsSection, TechnicalValue } from '../src'
import { Switch } from '../src/ui/switch'
import * as Select from '../src/ui/select'
import { Textarea } from '../src/ui/textarea'

const categories = [
  { id: 'layout', label: '界面布局' }, { id: 'record', label: '日志采集' },
  { id: 'alerts', label: '异常通知' }, { id: 'notes', label: '值班交接' },
].map(item => ({ ...item, href: `#${item.id}` }))
let current = $state('layout')
let inset = $state(false)
let reveal = $state(false)
let period = $state('7 天')
const options = ['告警合并', '上游超时', '线路中断', '缓存失效', '队列积压', '节点恢复']
</script>

<RoutePage variant="settings" tabbed>
  <PageHeader title="系统设置" />
  <RouteTabs sticky items={categories} {current} ariaLabel="设置分类" onnavigate={(item, event) => {
    event.preventDefault()
    current = item.id
    const section = document.getElementById(item.id)
    section?.querySelector('h2')?.focus({ preventScroll: true })
    section?.scrollIntoView({ block: 'start' })
  }} />
  <div class="settings-column" style:--settings-row-inset={inset ? '1rem' : '0px'} class:reveal>
    <SettingsSection id="layout" title="界面布局">
      <SettingRow title="行内缩进" description="为嵌套标题和设置行两侧增加一个字号的留白。">
        <Switch aria-label="行内缩进" bind:checked={inset} />
      </SettingRow>
      <SettingRow title="模拟粗指针热区透视" hint="虚线为触摸时的点击范围，控件本身尺寸不变。" hintLabel="热区说明">
        <Switch aria-label="模拟粗指针热区透视" bind:checked={reveal} />
      </SettingRow>
      <SettingsSection id="display" title="列表显示">
        <SettingRow title="显示节点位置"><Switch name="showLocation" aria-label="显示节点位置" checked /></SettingRow>
      </SettingsSection>
    </SettingsSection>
    <SettingsSection id="record" title="日志采集">
      <SettingRow title="保存时长">
        <Select.Root type="single" bind:value={period}>
          <Select.Trigger aria-label="保存时长" class="w-32">{period}</Select.Trigger>
          <Select.Content>{#each ['7 天', '14 天', '30 天'] as value}<Select.Item {value} label={value}>{value}</Select.Item>{/each}</Select.Content>
        </Select.Root>
      </SettingRow>
      <SettingRow title="当前集群"><TechnicalValue value="east-gateway-01" copyable={false} /></SettingRow>
      <details class="border-t py-4"><summary>采集范围</summary><p class="mt-2 text-muted-foreground">记录请求耗时、节点位置与事件类型，不记录请求正文。</p></details>
    </SettingsSection>
    <SettingsSection id="alerts" title="异常通知">
      {#each options as option, i}
        <SettingRow title={option}><Switch aria-label={option} checked={i < 3} /></SettingRow>
      {/each}
    </SettingsSection>
    <SettingsSection id="notes" title="值班交接">
      <FormControlRow label="交接说明" labelFor="handover">
        <Textarea id="handover" class="min-h-32" placeholder="下一班需要关注哪些节点？" />
      </FormControlRow>
    </SettingsSection>
  </div>
</RoutePage>

<style>
.reveal :global(.dawnroof-hit)::after {
  content: ''; position: absolute; inset: 50% auto auto 50%; transform: translate(-50%, -50%);
  width: 44px; height: 44px; border: 1px dashed var(--brand); background: var(--brand-soft);
}
</style>
