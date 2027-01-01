<script lang="ts">
import StepWizard from '../src/components/step-wizard.svelte'
let { currentStep }: { currentStep: number } = $props()
</script>

<StepWizard {currentStep} steps={[{ label: '选择' }, { label: '配置', status: 'disabled' }, { label: '确认', status: 'error' }]} onstepchange={() => {}}>
  {#snippet content(index, step)}<p>{index}:{step.label}</p>{/snippet}
  {#snippet footer(index)}<span>操作 {index}</span>{/snippet}
</StepWizard>
