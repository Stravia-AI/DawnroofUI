<script lang="ts" module>
type Tone = 'healthy' | 'warning' | 'error' | 'neutral'

interface Props {
  label: string
  tone?: Tone
  shape?: 'dot' | 'bar' | 'diamond' | 'hollow'
  pill?: boolean
  compact?: boolean
  /** Keep the accessible label when only the mark fits. */
  markOnly?: boolean
  align?: 'center' | 'start'
  title?: string
  class?: string
}

const tones = {
  neutral: 'text-muted-foreground',
  healthy: 'text-success',
  warning: 'text-warning',
  error: 'text-destructive',
} satisfies Record<Tone, string>

const shapes = { neutral: 'hollow', healthy: 'dot', warning: 'bar', error: 'diamond' } as const
const marks = {
  hollow: 'size-2 rounded-full border border-current',
  dot: 'size-2 rounded-full bg-current',
  bar: 'h-[0.2rem] w-[0.65rem] rounded-[1px] bg-current',
  diamond: 'size-2 rotate-45 rounded-[1px] bg-current',
}
const pills = {
  neutral: 'border-border bg-muted',
  healthy: 'border-success-border bg-success-soft',
  warning: 'border-warning-border bg-warning-soft',
  error: 'border-destructive-border bg-destructive-soft',
} satisfies Record<Tone, string>
</script>

<script lang="ts">
import { cn } from '../utils/utils.js'

let {
  label,
  tone = 'neutral',
  shape,
  pill = false,
  compact = false,
  markOnly = false,
  align = 'center',
  title,
  class: className,
}: Props = $props()
</script>

<span
  data-slot="status-indicator"
  data-tone={tone}
  data-shape={shape ?? shapes[tone]}
  role="status"
  {title}
  class={cn(
    'inline-flex min-w-0 max-w-full gap-1.5 text-xs font-medium text-pretty wrap-anywhere whitespace-normal',
    compact ? 'min-h-5' : 'min-h-6',
    align === 'start' ? 'items-start' : 'items-center',
    tones[tone],
    pill && ['rounded-md border px-2 py-0.5', pills[tone]],
    className,
  )}>
  <span class={cn('inline-grid shrink-0 place-items-center', align === 'start' && 'h-4')} aria-hidden="true">
    <span class={marks[shape ?? shapes[tone]]}></span>
  </span>
  <span class={markOnly ? 'sr-only' : undefined}>{label}</span>
</span>
