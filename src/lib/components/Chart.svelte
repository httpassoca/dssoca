<script module lang="ts">
  export type ChartXValue = number | string | Date
  export interface ChartPoint {
    x: ChartXValue
    y: number
  }
  export interface ChartSeries {
    label: string
    data: ChartPoint[]
    color?: string
  }
  export type ChartVariant = 'line' | 'area' | 'bar'
  // The dash cycle lives in palette.ts (shared with BumpChart); re-exported here as before.
  export { CHART_DASH_CYCLE } from '../palette.js'
</script>

<script lang="ts">
  import { CHART_DASH_CYCLE as DASH_CYCLE, CHART_PALETTE } from '../palette.js'
  import { scaleLinear, scaleTime, scaleBand } from 'd3-scale'
  import { line as shapeLine, area as shapeArea } from 'd3-shape'
  import { extent, max } from 'd3-array'
  import { resolveComponentSize, type Size } from '../config.js'
  import { chartMarkKey, chartTabStop, chartWindowKey } from '../core/chart-nav.js'

  type XType = 'linear' | 'time' | 'band'

  interface Props {
    /** One or more data series; each is drawn in the cycling palette unless `color` is set. */
    series: ChartSeries[]
    /** Rendering style. `bar` groups bars per x-category across series. Default `line`. */
    variant?: ChartVariant
    /** X scale kind. Defaults to `band` for bars, else `time` for Date x-values, else `linear`. */
    xType?: XType
    /** Format an x value for axis ticks + tooltip. */
    xFormat?: (x: ChartXValue) => string
    /** Format a y value for axis ticks + tooltip. */
    yFormat?: (y: number) => string
    /** Intrinsic drawing height in px. Default 240. */
    height?: number
    /** Intrinsic drawing width in px. Default 480. */
    width?: number
    /** Stretch to the container width via the viewBox (width:100%). */
    fluid?: boolean
    /** Show the series legend (labels + colour swatches; line/area swatches carry the dash). Default true. */
    legend?: boolean
    /**
     * Line/area: give each series after the first its own dash pattern (from `CHART_DASH_CYCLE`)
     * so series are told apart without colour. Default true.
     */
    dashes?: boolean
    /** Line/area: print each series' label directly at the end of its line. Default false. */
    endLabels?: boolean
    /** Show a tooltip on hover/focus of a datum. Default true. */
    tooltip?: boolean
    /** SR summary + accessible name; auto-generated when absent. */
    summary?: string
    /** Token size (sm|md|lg); inherits the global size when unset. */
    size?: Size
  }

  let {
    series,
    variant = 'line',
    xType,
    xFormat,
    yFormat,
    height = 240,
    width = 480,
    fluid = false,
    legend = true,
    dashes = true,
    endLabels = false,
    tooltip = true,
    summary,
    size,
  }: Props = $props()

  const PALETTE = CHART_PALETTE

  const cleanSeries = $derived((series ?? []).filter((s) => s && Array.isArray(s.data)))
  const isLineish = $derived(variant === 'line' || variant === 'area')

  // Approximate advance of one mono glyph at the tick font size, in SVG user units; used only to
  // reserve right-hand room for direct end-labels.
  const END_LABEL_CHAR = 7
  const END_LABEL_GAP = 6
  const endLabelRoom = $derived(
    endLabels && isLineish
      ? END_LABEL_GAP + Math.max(0, ...cleanSeries.map((s) => s.label.length)) * END_LABEL_CHAR
      : 0,
  )
  const M_TOP = 8
  const M_BOTTOM = 24
  const allPoints = $derived(cleanSeries.flatMap((s) => s.data))
  const isEmpty = $derived(allPoints.length === 0)

  function colorFor(s: ChartSeries, i: number): string {
    return s.color ?? PALETTE[i % PALETTE.length]
  }
  /** Dash pattern for series `i` ('' = solid). Only line/area strokes use it. */
  function dashFor(i: number): string {
    return dashes ? DASH_CYCLE[i % DASH_CYCLE.length] : ''
  }

  function toNum(x: ChartXValue): number {
    if (x instanceof Date) return x.getTime()
    return typeof x === 'number' ? x : Number(x)
  }
  function xKey(x: ChartXValue): string {
    return x instanceof Date ? String(x.getTime()) : String(x)
  }

  // Resolve the x scale kind.
  const xIsDate = $derived(allPoints.some((p) => p.x instanceof Date))
  const resolvedXType = $derived<XType>(
    xType ?? (variant === 'bar' ? 'band' : xIsDate ? 'time' : 'linear'),
  )

  const innerH = $derived(Math.max(0, height - M_TOP - M_BOTTOM))

  const fmtX = $derived(
    xFormat ?? ((x: ChartXValue) => (x instanceof Date ? x.toLocaleDateString() : String(x))),
  )
  const fmtY = $derived(yFormat ?? ((y: number) => String(y)))

  // Distinct x categories (band scale + grouped bars), in first-seen order.
  const categories = $derived.by(() => {
    const seen = new Map<string, ChartXValue>()
    for (const p of allPoints) {
      const k = xKey(p.x)
      if (!seen.has(k)) seen.set(k, p.x)
    }
    return [...seen.values()]
  })
  const categoryKeys = $derived(categories.map(xKey))

  // ── d3 scales ─────────────────────────────────────────────────────────────
  // Linear y scale [0..max] → [innerH..0], rounded to nice tick bounds.
  const yScaleObj = $derived(
    scaleLinear()
      .domain([0, max(allPoints, (p) => p.y) ?? 1])
      .nice()
      .range([innerH, 0]),
  )
  function yScale(y: number): number {
    return yScaleObj(y)
  }
  const yTicks = $derived(yScaleObj.ticks(5))

  // The left gutter grows with the widest y tick label so a formatted value ("1,200 ms") is
  // never pushed off the canvas; 40 stays the floor so short labels keep the old geometry.
  const yGutter = $derived(
    Math.max(
      40,
      END_LABEL_GAP + 4 + Math.max(0, ...yTicks.map((t) => fmtY(t).length)) * END_LABEL_CHAR,
    ),
  )
  const M = $derived({ top: M_TOP, right: 12 + endLabelRoom, bottom: M_BOTTOM, left: yGutter })
  const innerW = $derived(Math.max(0, width - M.left - M.right))

  // Band scale across the distinct categories (drives bars + categorical x).
  const xBand = $derived(scaleBand<string>().domain(categoryKeys).range([0, innerW]).padding(0.2))

  // Continuous x scales for line/area (time for Date values, else linear).
  const xLinear = $derived(
    scaleLinear()
      .domain((extent(allPoints, (p) => toNum(p.x)) as [number, number]) ?? [0, 1])
      .range([0, innerW]),
  )
  const xTime = $derived(
    scaleTime()
      .domain(
        (extent(allPoints, (p) => (p.x instanceof Date ? p.x : new Date(toNum(p.x)))) as [
          Date,
          Date,
        ]) ?? [new Date(0), new Date(1)],
      )
      .range([0, innerW]),
  )

  function xPos(x: ChartXValue): number {
    if (resolvedXType === 'band') return (xBand(xKey(x)) ?? 0) + xBand.bandwidth() / 2
    if (resolvedXType === 'time') return xTime(x instanceof Date ? x : new Date(toNum(x)))
    return xLinear(toNum(x))
  }

  // Axis ticks via the d3 scales.
  const xTicks = $derived.by<{ x: number; label: string }[]>(() => {
    if (resolvedXType === 'band') {
      // Many categories on a narrow chart: label every nth band so labels never collide.
      const labels = categories.map((c) => fmtX(c))
      const widest = Math.max(0, ...labels.map((l) => l.length)) * END_LABEL_CHAR + END_LABEL_GAP
      const every = Math.max(1, Math.ceil(widest / Math.max(1, xBand.step())))
      return categories.flatMap((c, k) =>
        k % every === 0 ? [{ x: xPos(c), label: labels[k] }] : [],
      )
    }
    if (resolvedXType === 'time') {
      return xTime.ticks(5).map((v) => ({ x: xTime(v), label: fmtX(v) }))
    }
    return xLinear.ticks(5).map((v) => ({ x: xLinear(v), label: fmtX(v) }))
  })

  // ── path generators (d3-shape) ─────────────────────────────────────────────
  const lineGen = $derived(
    shapeLine<ChartPoint>()
      .x((p) => xPos(p.x))
      .y((p) => yScale(p.y)),
  )
  const areaGen = $derived(
    shapeArea<ChartPoint>()
      .x((p) => xPos(p.x))
      .y0(innerH)
      .y1((p) => yScale(p.y)),
  )

  const linePaths = $derived.by(() => {
    if (variant !== 'line' && variant !== 'area') return []
    return cleanSeries.map((s, i) => ({
      d: lineGen(s.data) ?? '',
      color: colorFor(s, i),
      dash: dashFor(i),
      label: s.label,
    }))
  })

  // Direct end-labels: one per series at its last datum, nudged apart vertically so they
  // never overlap.
  const END_LABEL_MIN_GAP = 12
  const endLabelItems = $derived.by(() => {
    if (!endLabels || !isLineish) return []
    const items = cleanSeries
      .filter((s) => s.data.length > 0)
      .map((s) => {
        const last = s.data[s.data.length - 1]
        return { label: s.label, x: xPos(last.x) + END_LABEL_GAP, y: yScale(last.y) }
      })
      .sort((a, b) => a.y - b.y)
    for (let k = 1; k < items.length; k++) {
      items[k].y = Math.max(items[k].y, items[k - 1].y + END_LABEL_MIN_GAP)
    }
    return items
  })
  const areaPaths = $derived.by(() => {
    if (variant !== 'area') return []
    return cleanSeries.map((s, i) => ({
      d: areaGen(s.data) ?? '',
      color: colorFor(s, i),
      label: s.label,
    }))
  })

  // Grouped bars: each x-category holds one bar per series, packed across the band.
  const barGroups = $derived.by(() => {
    if (variant !== 'bar') return []
    const inner = scaleBand<number>()
      .domain(cleanSeries.map((_, i) => i))
      .range([0, xBand.bandwidth()])
      .padding(0.1)
    return categories.map((cat) => {
      const left = xBand(xKey(cat)) ?? 0
      const bars = cleanSeries
        .map((s, i) => {
          const pt = s.data.find((p) => xKey(p.x) === xKey(cat))
          if (!pt) return null
          const y = yScale(pt.y)
          return {
            x: left + (inner(i) ?? 0),
            y,
            w: inner.bandwidth(),
            h: Math.max(0, innerH - y),
            color: colorFor(s, i),
            label: s.label,
            value: pt.y,
            cat,
          }
        })
        .filter((b): b is NonNullable<typeof b> => b !== null)
      return { bars }
    })
  })

  // Point markers (line/area datums); one roving tab stop across all of them.
  const pointMarkers = $derived.by(() => {
    if (variant !== 'line' && variant !== 'area') return []
    return cleanSeries.flatMap((s, i) =>
      s.data.map((p) => ({
        cx: xPos(p.x),
        cy: yScale(p.y),
        color: colorFor(s, i),
        label: s.label,
        x: p.x,
        value: p.y,
      })),
    )
  })

  // Bars flattened in render order (category, then series) for the roving tabindex.
  const flatBars = $derived(barGroups.flatMap((g) => g.bars))

  // Roving tabindex: the chart is ONE tab stop; arrow keys move between marks (core/chart-nav.ts).
  const markCount = $derived(variant === 'bar' ? flatBars.length : pointMarkers.length)
  let focusIndex = $state(0)
  const tabStop = $derived(chartTabStop(focusIndex, markCount))
  let marksEl = $state<SVGGElement | null>(null)

  function onMarkKeydown(e: KeyboardEvent, i: number) {
    const result = chartMarkKey({ index: i, count: markCount, escape: 'dismiss' }, e.key)
    if (!result) return
    if (result.preventDefault) e.preventDefault()
    if (result.action.type === 'dismiss') return hide()
    const next = result.action.index
    focusIndex = next
    marksEl?.querySelector<SVGElement>(`[data-index="${next}"]`)?.focus()
  }
  // Escape also dismisses a hover-opened tooltip (WCAG 1.4.13).
  function onWindowKeydown(e: KeyboardEvent) {
    if (chartWindowKey(active !== null, e.key)) hide()
  }

  // Auto SR summary.
  const autoSummary = $derived.by(() => {
    if (isEmpty) return 'No data'
    const kind = variant === 'bar' ? 'Bar chart' : variant === 'area' ? 'Area chart' : 'Line chart'
    const names = cleanSeries.map((s) => s.label).join(', ')
    return `${kind} with ${cleanSeries.length} series (${names}); ${allPoints.length} data points.`
  })
  const srText = $derived(summary ?? autoSummary)

  const resolvedSize = $derived(resolveComponentSize('Chart', size))

  // Tooltip state.
  let active = $state<{
    label: string
    x: ChartXValue
    y: number
    cx: number
    cy: number
  } | null>(null)
  function show(label: string, x: ChartXValue, y: number, cx: number, cy: number) {
    if (tooltip) active = { label, x, y, cx, cy }
  }
  function hide() {
    active = null
  }
  function datumLabel(label: string, x: ChartXValue, y: number): string {
    return `${label}: ${fmtX(x)}, ${fmtY(y)}`
  }
</script>

<svelte:window onkeydown={onWindowKeydown} />

<div
  class="ss-chart"
  class:fluid
  data-variant={variant}
  data-size-variant={resolvedSize}
  role="group"
  aria-label={srText}
>
  {#if isEmpty}
    <span class="empty" aria-hidden="true">—</span>
    <span class="sr-only">No data</span>
  {:else}
    <div class="plot">
      <svg
        class="canvas"
        viewBox="0 0 {width} {height}"
        width={fluid ? undefined : width}
        height={fluid ? undefined : height}
        preserveAspectRatio="xMidYMid meet"
        role="presentation"
      >
        <g transform="translate({M.left},{M.top})" bind:this={marksEl}>
          <!-- gridlines + y axis -->
          {#each yTicks as t}
            <line class="grid" x1="0" x2={innerW} y1={yScale(t)} y2={yScale(t)} />
            <text class="tick y" x="-6" y={yScale(t)} dy="0.32em" text-anchor="end">{fmtY(t)}</text>
          {/each}
          <line class="axis" x1="0" x2="0" y1="0" y2={innerH} />

          <!-- x axis -->
          <line class="axis" x1="0" x2={innerW} y1={innerH} y2={innerH} />
          {#each xTicks as t}
            <text class="tick x" x={t.x} y={innerH + 16} text-anchor="middle">{t.label}</text>
          {/each}

          <!-- series -->
          {#if variant === 'area'}
            {#each areaPaths as p}
              <path class="area" d={p.d} style="fill:{p.color}" />
            {/each}
          {/if}

          {#if variant === 'line' || variant === 'area'}
            {#each linePaths as p}
              <path
                class="line"
                class:dashed={p.dash !== ''}
                d={p.d}
                style="stroke:{p.color}"
                stroke-dasharray={p.dash || undefined}
              />
            {/each}
            {#each endLabelItems as l, k (k)}
              <text class="end-label" x={l.x} y={l.y} dy="0.32em" aria-hidden="true">{l.label}</text
              >
            {/each}
            {#each pointMarkers as m, i (i)}
              <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
              <circle
                class="point"
                cx={m.cx}
                cy={m.cy}
                r="4"
                style="fill:{m.color}"
                tabindex={i === tabStop ? 0 : -1}
                role="img"
                data-index={i}
                aria-label={datumLabel(m.label, m.x, m.value)}
                onkeydown={(e) => onMarkKeydown(e, i)}
                onfocus={() => {
                  focusIndex = i
                  show(m.label, m.x, m.value, m.cx, m.cy)
                }}
                onblur={hide}
                onmouseenter={() => show(m.label, m.x, m.value, m.cx, m.cy)}
                onmouseleave={hide}
              />
            {/each}
          {/if}

          {#if variant === 'bar'}
            {#each flatBars as b, i (i)}
              <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
              <rect
                class="bar"
                x={b.x}
                y={b.y}
                width={b.w}
                height={b.h}
                style="fill:{b.color}"
                tabindex={i === tabStop ? 0 : -1}
                role="img"
                data-index={i}
                aria-label={datumLabel(b.label, b.cat, b.value)}
                onkeydown={(e) => onMarkKeydown(e, i)}
                onfocus={() => {
                  focusIndex = i
                  show(b.label, b.cat, b.value, b.x + b.w / 2, b.y)
                }}
                onblur={hide}
                onmouseenter={() => show(b.label, b.cat, b.value, b.x + b.w / 2, b.y)}
                onmouseleave={hide}
              />
            {/each}
          {/if}
        </g>
      </svg>

      {#if tooltip && active}
        <div
          class="tooltip"
          aria-hidden="true"
          style="left:{((active.cx + M.left) / width) * 100}%;top:{((active.cy + M.top) / height) *
            100}%"
        >
          <span class="t-label">{active.label}</span>
          <span class="t-val">{fmtX(active.x)} · {fmtY(active.y)}</span>
        </div>
      {/if}
    </div>

    {#if legend}
      <ul class="legend">
        {#each cleanSeries as s, i}
          <li class="legend-item">
            {#if isLineish}
              <svg
                class="swatch-line"
                viewBox="0 0 24 10"
                preserveAspectRatio="none"
                aria-hidden="true"
                data-dash={dashFor(i) || 'solid'}
              >
                <line
                  x1="0"
                  x2="24"
                  y1="5"
                  y2="5"
                  style="stroke:{colorFor(s, i)}"
                  stroke-dasharray={dashFor(i) || undefined}
                />
              </svg>
            {:else}
              <span class="swatch" style="background:{colorFor(s, i)}" aria-hidden="true"></span>
            {/if}
            <span class="legend-label">{s.label}</span>
          </li>
        {/each}
      </ul>
    {/if}
  {/if}
</div>

<style lang="scss">
  .ss-chart {
    display: inline-flex;
    flex-direction: column;
    gap: var(--ss-gap-sm);
    font-family: var(--ss-font-body);
    color: var(--ss-fg);
    max-width: 100%;

    &.fluid {
      display: flex;
      width: 100%;
    }

    .plot {
      position: relative;
      width: 100%;
    }

    .canvas {
      display: block;
      max-width: 100%;
      height: auto;
      overflow: visible;
    }

    &.fluid .canvas {
      width: 100%;
    }

    .empty {
      align-self: center;
      margin: auto;
      padding: var(--ss-gap-sm);
      color: var(--ss-fg-muted);
      font-family: var(--ss-font-mono);
      line-height: 1;
      min-height: var(--ss-chart-h, 240px);
      display: flex;
      align-items: center;
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    .grid {
      stroke: var(--ss-line);
      stroke-width: 1;
      opacity: 0.5;
      shape-rendering: crispEdges;
    }

    .axis {
      stroke: var(--ss-line);
      stroke-width: 1;
      shape-rendering: crispEdges;
    }

    .tick {
      font-family: var(--ss-font-mono);
      font-size: var(--ss-ui-xs);
      fill: var(--ss-fg-muted);
    }

    .line {
      fill: none;
      stroke-width: 2;
      stroke-linejoin: round;
      stroke-linecap: round;
    }

    .line.dashed {
      /* round caps would swallow short dash gaps */
      stroke-linecap: butt;
    }

    .end-label {
      font-family: var(--ss-font-mono);
      font-size: var(--ss-ui-xs);
      fill: var(--ss-fg);
    }

    .area {
      opacity: 0.18;
      stroke: none;
    }

    // Hover/focus ring the mark with a stroke instead of growing its radius, so neighbouring
    // marks and the tooltip anchor never shift.
    .point {
      cursor: default; // data marks are not clickable
      transition: stroke var(--ss-dur-fast) var(--ss-ease);
      &:hover {
        stroke: var(--ss-fg-muted);
        stroke-width: 2;
      }
      &:focus-visible {
        outline: none;
        stroke: var(--ss-fg);
        stroke-width: 2;
      }
    }

    .bar {
      cursor: default; // data marks are not clickable
      transition: opacity var(--ss-dur-fast) var(--ss-ease);
      &:hover {
        opacity: 0.85;
      }
      &:focus-visible {
        outline: none;
        stroke: var(--ss-fg);
        stroke-width: 2;
      }
    }

    .tooltip {
      position: absolute;
      transform: translate(-50%, calc(-100% - 8px));
      pointer-events: none;
      background: var(--ss-bg-elev);
      border: 1px solid var(--ss-line-strong);
      padding: var(--ss-gap-sm);
      font-size: var(--ss-ui-xs);
      line-height: 1.3;
      white-space: nowrap;
      display: flex;
      flex-direction: column;
      gap: 2px;
      z-index: 2;

      .t-label {
        font-family: var(--ss-font-mono);
        color: var(--ss-fg);
      }
      .t-val {
        font-family: var(--ss-font-mono);
        color: var(--ss-fg-muted);
      }
    }

    .legend {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ss-gap-sm);
      list-style: none;
      margin: 0;
      padding: 0;
    }

    .legend-item {
      display: inline-flex;
      align-items: center;
      gap: var(--ss-gap-xs);
      font-size: var(--ss-ui-xs);
      font-family: var(--ss-font-mono);
      color: var(--ss-fg-muted);
    }

    .swatch {
      inline-size: calc(var(--ss-icon) * 0.5);
      block-size: calc(var(--ss-icon) * 0.5);
      flex: none;
      display: inline-block;
    }

    /* line/area legend key: a short stroke with the series' dash pattern */
    .swatch-line {
      inline-size: calc(var(--ss-icon) * 1.2);
      block-size: calc(var(--ss-icon) * 0.5);
      flex: none;
      display: inline-block;
      overflow: visible;

      line {
        stroke-width: 2;
      }
    }
  }
</style>
