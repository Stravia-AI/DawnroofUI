<script lang="ts">
import { rulerHour } from './date-time-picker.js'

let { label, hour = $bindable() }: { label: string; hour: string } = $props()
const gradient = $props.id()
const ticks = Array.from({ length: 24 }, (_, i) => ({
  x: 8 * (i + 1),
  y: 34 - 23 * Math.sin(Math.PI * i / 23) ** 3,
  major: i % 6 === 0 || i === 23,
}))
const curve = `M${ticks.map(({ x, y }) => `${x} ${y}`).join('L')}`
const current = $derived(ticks[Number(hour)] ? Number(hour) : 0)

const needle = $derived(ticks[current])

function select(next: number) {
  hour = String(Math.max(0, Math.min(23, next))).padStart(2, '0')
}

function drag(event: PointerEvent & { currentTarget: HTMLDivElement }) {
  const rail = event.currentTarget
  if (event.type === 'pointerdown') {
    if (!event.isPrimary || event.button !== 0) return
    rail.focus({ preventScroll: true })
    rail.setPointerCapture(event.pointerId)
  } else if (!rail.hasPointerCapture(event.pointerId)) return
  const { left, width } = rail.getBoundingClientRect()
  select(rulerHour((event.clientX - left) / width))
  if (event.type === 'pointerup') rail.releasePointerCapture(event.pointerId)
}
</script>

<div
  role="slider"
  tabindex="0"
  aria-label={label}
  aria-valuemin={0}
  aria-valuemax={23}
  aria-valuenow={current}
  class="h-19 min-w-0 cursor-ew-resize touch-none rounded-md select-none"
  onpointerdown={drag}
  onpointermove={drag}
  onpointerup={drag}
  onkeydown={event => {
    switch (event.key) {
      case 'Home': select(0); break
      case 'End': select(23); break
      case 'ArrowLeft': case 'ArrowDown': select(current - 1); break
      case 'ArrowRight': case 'ArrowUp': select(current + 1); break
      default: return
    }
    event.preventDefault()
  }}>
  <svg class="size-full" viewBox="0 0 200 76" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id={gradient}>
        <stop stop-color="var(--night)" />
        <stop offset=".26" stop-color="var(--dawn)" />
        <stop offset=".52" stop-color="var(--noon)" />
        <stop offset=".77" stop-color="var(--dawn)" />
        <stop offset="1" stop-color="var(--night)" />
      </linearGradient>
    </defs>
    <path d="{curve}L192 40H8Z" fill="url(#{gradient})" opacity=".48" />
    <path d={curve} fill="none" stroke="url(#{gradient})" stroke-width="1.25" />
    <path d="M8 40H192" stroke="var(--border)" />
    {#each ticks as tick, i (i)}
      <path d="M{tick.x} 40v{tick.major ? 12 : i % 3 ? 5 : 8}" stroke="var(--muted-foreground)" opacity={tick.major ? .9 : .5} />
      {#if tick.major}
        <text x={tick.x} y="68" text-anchor="middle" fill="var(--muted-foreground)" font-size="11">{String(i).padStart(2, '0')}</text>
      {/if}
    {/each}
    <g transform="translate({needle.x} 0)" stroke="var(--brand)">
      <line y1={needle.y} y2="52" stroke-width="1.5" />
      <circle cy={needle.y} r="4.5" stroke-width="2" fill="var(--popover)" />
      <circle cy="40" r="2" fill="var(--brand)" />
    </g>
  </svg>
</div>

<style>
  svg {
    --night: color-mix(in oklch, var(--brand) 72%, var(--muted-foreground));
    --dawn: color-mix(in oklch, var(--warning) 70%, var(--destructive));
    --noon: color-mix(in oklch, var(--warning) 44%, oklch(88% .15 90));
  }
  @media (width < 30rem) {
    :global([data-date-time-picker='datetime']) :is(text, circle) {
      transform-box: fill-box;
      transform-origin: center;
      transform: scaleY(1.4);
    }
  }
</style>
