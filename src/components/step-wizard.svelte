<script lang="ts">
import type { StepWizardProps } from './workflow-types.js'
import { adjacentStep, stepStatus } from '../internal/wizard.js'

let { steps, currentStep, onstepchange, content, footer, ariaLabel = '步骤', labels }: StepWizardProps = $props()
let text = $derived({ pending: '待处理', completed: '已完成', current: '当前', disabled: '不可用', error: '错误', ...labels })
let active = $derived(steps[currentStep])
let nav: HTMLElement

function navigate(event: KeyboardEvent, from: number) {
  const next = adjacentStep(steps, from, event.key)
  if (next === undefined) return
  event.preventDefault()
  nav.querySelectorAll('button')[next]?.focus()
}

$effect(() => {
  const button = nav.children[currentStep] as HTMLElement | undefined
  if (!button) return
  const offset = button.offsetLeft - nav.scrollLeft
  if (offset < 0) nav.scrollLeft += offset
  else if (offset + button.offsetWidth > nav.clientWidth) nav.scrollLeft += offset + button.offsetWidth - nav.clientWidth
})
</script>

<nav bind:this={nav} aria-label={ariaLabel}>
  {#each steps as step, i}
    {@const status = stepStatus(step, i, currentStep)}
    <button type="button" data-status={status} disabled={status === 'disabled'}
      aria-current={currentStep === i ? 'step' : undefined} aria-label={`${step.label} · ${text[status]}`}
      onkeydown={event => navigate(event, i)} onclick={() => { if (i !== currentStep) onstepchange(i) }}>
      <span aria-hidden="true">{status === 'completed' ? '✓' : status === 'error' ? '!' : i + 1}</span>
      {step.label}
    </button>
  {/each}
</nav>
{#if active && active.status !== 'disabled'}
  <div class="panel">{@render content(currentStep, active)}</div>
  {#if footer}<div class="actions">{@render footer(currentStep, active)}</div>{/if}
{/if}

<style>
  nav { position: relative; display: flex; overflow-x: auto; border-bottom: 1px solid var(--border); }
  button {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 1 0 auto;
    gap: .5rem;
    padding: .875rem 1rem;
    font-size: .875rem;
    color: var(--muted-foreground);
    border-bottom: 2px solid transparent;
    cursor: pointer;
  }
  button:hover:not(:disabled) { background: var(--muted); }
  button:focus-visible { outline: 2px solid var(--ring); outline-offset: -2px; }
  button:disabled { opacity: .55; cursor: not-allowed; }
  span { display: grid; place-items: center; width: 1.5rem; height: 1.5rem; border-radius: 50%; background: var(--muted); }
  [aria-current] { color: var(--brand); border-color: currentColor; font-weight: 600; }
  [aria-current] span { color: var(--brand-foreground); background: var(--brand); }
  [data-status=completed] { color: var(--success); }
  [data-status=error] { color: var(--destructive); }
  [data-status=error] span { color: inherit; background: var(--destructive-soft); }
  .panel { padding-block: 1.25rem; }
  .actions { display: flex; justify-content: end; flex-wrap: wrap; gap: .5rem; }
</style>
