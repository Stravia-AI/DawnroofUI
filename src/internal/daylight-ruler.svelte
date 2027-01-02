<script lang="ts">
import { rulerHour, type Endpoint, type RulerRange } from './date-time-picker.js'

let { label, hour = $bindable(), range, liveClocks }: {
  label: string
  hour: string
  range?: RulerRange
  liveClocks?: Record<Endpoint, string[]>
} = $props()
const gradient = $props.id()
const ticks = Array.from({ length: 24 }, (_, i) => ({
  x: 8 * (i + 1),
  y: 34 - 23 * Math.sin(Math.PI * i / 23) ** 3,
  major: i % 6 === 0 || i === 23,
}))
const curve = `M${ticks.map(({ x, y }) => `${x} ${y}`).join('L')}`
const sides = ['start', 'end'] as const
const points = $derived((range ? sides : sides.slice(0, 1)).map(side => {
  const value = Number(range ? range[side].hour : hour)
  const current = ticks[value] ? value : 0
  const tick = ticks[current]
  // 实时浏览时沿日照曲线插值，编辑仍按整小时吸附。
  const clock = liveClocks?.[side]
  const fraction = clock ? (Number(clock[1]) * 60 + Number(clock[2] ?? 0)) / 3600 : 0
  // 23 点之后只在末端留白中推进，给圆点留出空间。
  const next = ticks[current + 1] ?? { x: 194, y: tick.y }
  return { side, current, x: tick.x + fraction * (next.x - tick.x), y: tick.y + fraction * (next.y - tick.y) }
}))
const coincident = $derived(range && points[0].current === points[1].current)
const crowded = $derived(coincident || (range && Math.abs(points[0].x - points[1].x) < 7))
// 两个时间相近时也保留可命中的圆点，指针根部仍对准实际时间。
const markers = $derived(points.map(point => {
  const offset = crowded ? (point.side === 'start' ? -5 : 5) : 0
  return { ...point, x: point.x + offset, offset }
}))
let rail: HTMLDivElement
let dragging: Endpoint = 'start'
let grabOffset = 0

function select(side: Endpoint, next: number) {
  const value = String(Math.max(0, Math.min(23, next))).padStart(2, '0')
  if (range) range.select(side, value)
  else hour = value
}

function drag(event: PointerEvent) {
  const { left, width } = rail.getBoundingClientRect()
  const fraction = (event.clientX - left) / width
  if (event.type === 'pointerdown') {
    if (!event.isPrimary || event.button !== 0) return
    dragging = range?.active ?? 'start'
    if (range) {
      const a = Math.abs(fraction * 200 - markers[0].x)
      const b = Math.abs(fraction * 200 - markers[1].x)
      if (a !== b) dragging = a < b ? 'start' : 'end'
    }
    // 按住实时指针时从原小时开始拖，不因分秒插值被舍入到下一小时。
    const marker = markers[dragging === 'start' ? 0 : 1]
    grabOffset = liveClocks && Math.abs(fraction * 200 - marker.x) <= 5
      ? fraction - ticks[marker.current].x / 200 : 0
    rail.querySelector<HTMLElement>(`[data-handle=${dragging}]`)?.focus({ preventScroll: true })
    rail.setPointerCapture(event.pointerId)
  } else if (!rail.hasPointerCapture(event.pointerId)) return
  if (coincident && Math.abs(fraction * 200 - ticks[markers[0].current].x) <= 6) {
    select(dragging, markers[0].current)
  } else select(dragging, rulerHour(fraction - grabOffset))
  if (event.type === 'pointerup') rail.releasePointerCapture(event.pointerId)
}
</script>

<div bind:this={rail} role="group" aria-label={label} class="ruler relative h-19 min-w-0 cursor-ew-resize touch-none rounded-md select-none"
  onpointerdown={drag} onpointermove={drag} onpointerup={drag}>
  {#each markers as { side, current, x } (side)}
    <div role="slider" tabindex="0" data-handle={side}
      class="absolute inset-y-0 rounded-md focus-visible:outline-2 focus-visible:outline-ring"
      style:left={range ? `clamp(0px, ${x / 2}% - 7px, 100% - 14px)` : '0'} style:width={range ? '14px' : '100%'}
      aria-label={range?.[side].label ?? label} aria-valuemin={0} aria-valuemax={23} aria-valuenow={current}
      onkeydown={event => {
        switch (event.key) {
          case 'Home': select(side, 0); break
          case 'End': select(side, 23); break
          case 'ArrowLeft': case 'ArrowDown': select(side, current - 1); break
          case 'ArrowRight': case 'ArrowUp': select(side, current + 1); break
          default: return
        }
        event.preventDefault()
      }}></div>
  {/each}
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
    {#if range}
      <rect x={Math.min(markers[0].x, markers[1].x)} y="6" width={Math.abs(markers[1].x - markers[0].x)} height="46" rx="3" fill="var(--warning)" opacity=".24" />
    {/if}
    {#each markers as needle (needle.side)}
      <g transform="translate({needle.x} 0)" stroke="var(--brand)">
        <line y1={needle.y} x2={-needle.offset} y2="52" stroke-width="1.5" />
        <circle cy={needle.y} r="4.5" stroke-width="2" fill={range?.active === needle.side ? 'var(--brand)' : 'var(--popover)'} />
        <circle cx={-needle.offset} cy="40" r="2" fill="var(--brand)" />
      </g>
    {/each}
  </svg>
</div>

<style>
  svg {
    --night: color-mix(in oklch, var(--brand) 72%, var(--muted-foreground));
    --dawn: color-mix(in oklch, var(--warning) 70%, var(--destructive));
    --noon: color-mix(in oklch, var(--warning) 44%, oklch(88% .15 90));
  }
  @media (width < 36rem) {
    :global([data-date-time-range-picker]) :is(text, circle) {
      transform-box: fill-box;
      transform-origin: center;
      transform: scaleX(.75);
    }
  }
  @media (width < 30rem) {
    :global([data-date-time-picker='datetime']) .ruler { height: 3.5rem; }
    :global([data-date-time-picker='datetime']) :is(text, circle) {
      transform-box: fill-box;
      transform-origin: center;
      transform: scaleY(1.4);
    }
  }
</style>
