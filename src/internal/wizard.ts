import type { WizardStep, StepStatus } from '../components/workflow-types.js'

export function stepStatus(step: WizardStep, index: number, current: number): StepStatus {
  if (step.status === 'disabled' || step.status === 'error') return step.status
  if (index === current) return 'current'
  if (step.status && step.status !== 'current') return step.status
  return index < current ? 'completed' : 'pending'
}

export function adjacentStep(steps: readonly WizardStep[], from: number, key: string) {
  const delta = key === 'ArrowRight' || key === 'ArrowDown' ? 1 : key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 0
  if (!delta) return
  for (let i = from + delta; i >= 0 && i < steps.length; i += delta) {
    if (steps[i].status !== 'disabled') return i
  }
}
