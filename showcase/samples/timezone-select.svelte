<script lang="ts">
import { TimezoneSelect } from '@dawnroof/ui'

const labels = {
  placeholder: '沿用团队时区', search: '搜索城市、时区或 UTC 偏移', clear: '清空', empty: '没有匹配的时区',
  currentGroup: '浏览器时区', currentBadge: '当前', groups: {
    Africa: '非洲', America: '美洲', Antarctica: '南极洲', Arctic: '北极', Asia: '亚洲', Atlantic: '大西洋',
    Australia: '澳洲', Etc: '通用', Europe: '欧洲', Indian: '印度洋', Pacific: '太平洋',
  },
}
let local = $state('')
let reports = $state('UTC')
let legacy = $state('Asia/Calcutta')
let override = $state('')
</script>

<div class="grid w-full max-w-md gap-4 text-sm">
  <div class="grid gap-1.5">
    <label for="local-zone">个人时区 · 默认跟随浏览器初值</label>
    <TimezoneSelect id="local-zone" locale="zh-CN" {labels} bind:value={local} />
  </div>
  <div class="grid gap-1.5">
    <label for="report-zone">报表结算时区</label>
    <TimezoneSelect id="report-zone" locale="zh-CN" {labels} bind:value={reports} />
  </div>
  <div class="grid gap-1.5">
    <label for="legacy-zone">历史任务时区 · 保留别名</label>
    <TimezoneSelect id="legacy-zone" locale="zh-CN" {labels} bind:value={legacy} />
  </div>
  <div class="grid gap-1.5">
    <label for="override-zone">通知时区（可选）</label>
    <TimezoneSelect id="override-zone" locale="zh-CN" {labels} bind:value={override} clearable defaultToBrowser={false} />
  </div>
</div>
