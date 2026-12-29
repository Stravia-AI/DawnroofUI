<script lang="ts">
import * as Field from '../src/ui/field/index.js'
import * as Pagination from '../src/ui/pagination/index.js'
import * as RadioGroup from '../src/ui/radio-group/index.js'
import * as Sidebar from '../src/ui/sidebar/index.js'
import * as ToggleGroup from '../src/ui/toggle-group/index.js'
import { Slider } from '../src/ui/slider/index.js'
</script>

<Sidebar.Provider isMobile={false}>
  <Sidebar.Rail label="切换导航" />
  <Sidebar.MenuSkeleton />
  <Sidebar.MenuSkeleton width="55%" />
</Sidebar.Provider>

<Field.Field size="number" orientation="horizontal">
  <Field.Title>允许同时连接的最大客户端数量</Field.Title>
  <input type="number" aria-label="连接上限" />
</Field.Field>

<ToggleGroup.Root type="single">
  <ToggleGroup.Item value="one" variant="outline" size="sm">第一项</ToggleGroup.Item>
</ToggleGroup.Root>

<RadioGroup.Root>
  <RadioGroup.Item value="one">普通单选</RadioGroup.Item>
</RadioGroup.Root>
<RadioGroup.Root variant="segmented">
  <RadioGroup.Item value="two">分段选项</RadioGroup.Item>
</RadioGroup.Root>

<Slider size="lg" orientation="vertical" max={3} />

<Pagination.Root count={50} page={2}>
  <Pagination.PrevButton class="prev-probe" label="上页" ariaLabel="前往上一页" />
  <Pagination.NextButton class="next-probe" label="下页" ariaLabel="前往下一页" />
</Pagination.Root>
