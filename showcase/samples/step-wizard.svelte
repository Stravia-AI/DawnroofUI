<script lang="ts">
import { StepWizard } from '@dawnroof/ui'
import { Button } from '@dawnroof/ui/ui/button'
let currentStep = $state(0)
const steps = [{ label: '选择节点' }, { label: '巡检周期' }, { label: '核对计划' }]
const descriptions = ['上海一站 · 主节点', '每 15 分钟检查一次连接状态。', '上海一站将每 15 分钟执行一次巡检。']
</script>

<StepWizard {steps} {currentStep} onstepchange={index => currentStep = index}>
  {#snippet content(index, step)}
    <h3 class="mb-2 font-medium">{step.label}</h3>
    <p class="text-muted-foreground">{descriptions[index]}</p>
  {/snippet}
  {#snippet footer(index)}
    <Button variant="outline" disabled={!index} onclick={() => currentStep--}>上一步</Button>
    <Button disabled={index === steps.length - 1} onclick={() => currentStep++}>下一步</Button>
  {/snippet}
</StepWizard>
