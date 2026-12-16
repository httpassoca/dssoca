<script module lang="ts">
  export interface BumpSeries {
    /** Competitor label shown at the last node and in the tooltip / accessible name. */
    label: string
    /** 1-based finishing ranks; `ranks[i]` is the rank at stage `i` (length must match `stages`). */
    ranks: number[]
    /** Optional per-series colour; falls back to the cycling palette. */
    color?: string
  }
</script>

<script lang="ts">
  import { CHART_DASH_CYCLE, CHART_PALETTE } from '../palette.js'
  import { scalePoint, scaleLinear } from 'd3-scale'
  import { line as shapeLine } from 'd3-shape'
  import { max } from 'd3-array'
  import { resolveComponentSize, type Size } from '../config.js'
  import { chartMarkKey, chartTabStop, chartWindowKey } from '../core/chart-nav.js'

  interface Props {
    /** One series per competitor; each carries a `label`, `ranks` and optional `color`. */
    series: BumpSeries[]
    /** Ordered x-axis category labels (e.g. ['G1','G2','G3','G4']). */
    stages: string[]
    /**
     * Draw each series label at its last node (direct labelling). Default true. When false, the
     * lines take distinct dash patterns instead so series are never told apart by colour alone.
     */
    showLabels?: boolean
    /** Intrinsic drawing height in px. Default 280. */
    height?: number
    /** Intrinsic drawing width in px. Default 480. */
    width?: number
    /** Stretch to the container width via the viewBox (width:100%). */
    fluid?: boolean
    /** Reveal a tooltip on hover/focus of a node. Default true. */
    tooltip?: boolean
    /** SR summary + accessible name; auto-generated when absent. */
    summary?: string
    /** Token size (sm|md|lg); inherits the global size when unset. */
    size?: Size
  }

  let {
    series,
    stages,
    showLabels = true,
    height = 280,
    width = 480,
    fluid = false,
    tooltip = true,
    summary,
    size,
  }: Props = $props()

  const PALETTE = CHART_PALETTE

  const cleanSeries = $derived((series ?? []).filter((s) => s && Array.isArray(s.ranks)))

  // The right gutter fits the longest end label (≈7 user units per mono glyph) so it is never
  // cut off at the edge; 56 stays the floor so short names keep the old geometry.
  const M = $derived({
    top: 12,
    right: showLabels
      ? Math.max(56, 16 + Math.max(0, ...cleanSeries.map((s) => s.label.length)) * 7)
      : 24,
    bottom: 28,
    left: 32,
  })
  const cleanStages = $derived(stages ?? [])
  const isEmpty = $derived(cleanSeries.length === 0 || cleanStages.length === 0)

  function colorFor(s: BumpSeries, i: number): string {
    return s.color ?? PALETTE[i % PALETTE.length]
  }

  const innerW = $derived(Math.max(0, width - M.left - M.right))
  const innerH = $derived(Math.max(0, height - M.top - M.bottom))

  // Highest rank present across all series; default to the competitor count.
  const maxRank = $derived(
    max(cleanSeries.flatMap((s) => s.ranks.filter((r) => Number.isFinite(r)))) ??
      cleanSeries.length,
  )

  // x over stages; y maps rank 1 → top (0) and maxRank → bottom (innerH).
  const xScaleObj = $derived(
    scalePoint<string>().domain(cleanStages).range([0, innerW]).padding(0.5),
  )
  const yScaleObj = $derived(scaleLinear().domain([1, maxRank]).range([0, innerH]))

  // Integer rank ticks 1..maxRank.
  const rankTicks = $derived(
    Array.from({ length: Math.max(1, Math.round(maxRank)) }, (_, i) => i + 1),
  )

  // One node per (series, stage) where the rank is finite. `i` is the series-major flat index
  // used by the roving tabindex (1-D: walking a series' line stage by stage, then the next series).
  const seriesNodes = $derived.by(() => {
    let i = 0
    return cleanSeries.map((s, si) => {
      const color = colorFor(s, si)
      const nodes = cleanStages
        .map((stage, j) => {
          const rank = s.ranks[j]
          if (!Number.isFinite(rank)) return null
          return {
            cx: xScaleObj(stage) ?? 0,
            cy: yScaleObj(rank),
            stage,
            rank,
            label: s.label,
            color,
          }
        })
        .filter((n): n is NonNullable<typeof n> => n !== null)
        .map((n) => ({ ...n, i: i++ }))
      return { label: s.label, color, nodes }
    })
  })
  const nodeCount = $derived(seriesNodes.reduce((sum, s) => sum + s.nodes.length, 0))

  const lineGen = $derived(
    shapeLine<{ cx: number; cy: number }>()
      .x((n) => n.cx)
      .y((n) => n.cy),
  )

  const linePaths = $derived(
    seriesNodes.map((s, si) => ({
      d: lineGen(s.nodes) ?? '',
      color: s.color,
      label: s.label,
      // Without direct labels, a dash pattern carries identity alongside the colour (WCAG 1.4.1).
      dash: showLabels ? '' : CHART_DASH_CYCLE[si % CHART_DASH_CYCLE.length],
    })),
  )

  // Last node of each series for direct labelling.
  const endLabels = $derived.by(() => {
    if (!showLabels) return [] as { x: number; y: number; label: string }[]
    return seriesNodes
      .filter((s) => s.nodes.length > 0)
      .map((s) => {
        const last = s.nodes[s.nodes.length - 1]
        return { x: last.cx + 8, y: last.cy, label: s.label }
      })
  })

  const autoSummary = $derived.by(() => {
    if (isEmpty) return 'No data'
    const stageNames = cleanStages.join(', ')
    return `Bump chart with ${cleanSeries.length} series over ${cleanStages.length} stages (${stageNames}).`
  })
  const srText = $derived(summary ?? autoSummary)

  const resolvedSize = $derived(resolveComponentSize('Chart', size))

  let active = $state<{
    label: string
    stage: string
    rank: number
    cx: number
    cy: number
  } | null>(null)
  function show(label: string, stage: string, rank: number, cx: number, cy: number) {
    if (tooltip) active = { label, stage, rank, cx, cy }
  }
  function hide() {
    active = null
  }
  // WCAG 1.4.13: Escape dismisses the tooltip even when it was opened by hover (focus elsewhere).
  $effect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      if (chartWindowKey(true, e.key)) hide()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // Roving tabindex: the whole chart is one tab stop (DS-0161 / core/chart-nav.ts).
  let focusIndex = $state(0)
  const tabStop = $derived(chartTabStop(focusIndex, nodeCount))
  let nodesEl = $state<SVGGElement | null>(null)

  function onNodeKeydown(e: KeyboardEvent, i: number) {
    const result = chartMarkKey({ index: i, count: nodeCount, escape: 'dismiss' }, e.key)
    if (!result) return
    if (result.preventDefault) e.preventDefault()
    if (result.action.type === 'dismiss') return hide()
    const next = result.action.index
    focusIndex = next
    nodesEl?.querySelector<SVGElement>(`[data-index="${next}"]`)?.focus()
  }

  function nodeLabel(label: string, stage: string, rank: number): string {
    return `${label}: ${stage}, rank ${rank}`
  }
</script>

<div class="ss-bump" class:fluid data-size-variant={resolvedSize} role="group" aria-label={srText}>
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
        <g transform="translate({M.left},{M.top})">
          <!-- gridlines + y axis (rank ticks) -->
          {#each rankTicks as t}
            <line class="grid" x1="0" x2={innerW} y1={yScaleObj(t)} y2={yScaleObj(t)} />
            <text class="tick y" x="-6" y={yScaleObj(t)} dy="0.32em" text-anchor="end">{t}</text>
          {/each}
          <line class="axis" x1="0" x2="0" y1="0" y2={innerH} />
          <line class="axis" x1="0" x2={innerW} y1={innerH} y2={innerH} />

          <!-- x axis (stage labels) -->
          {#each cleanStages as stage}
            <text class="tick x" x={xScaleObj(stage)} y={innerH + 16} text-anchor="middle"
              >{stage}</text
            >
          {/each}

          <!-- connecting lines -->
          {#each linePaths as p}
            <path
              class="line"
              class:dashed={p.dash !== ''}
              d={p.d}
              style="stroke:{p.color}"
              stroke-dasharray={p.dash || undefined}
            />
          {/each}

          <!-- nodes (series-major roving tabindex) -->
          <g class="nodes" bind:this={nodesEl}>
            {#each seriesNodes as s}
              {#each s.nodes as n}
                <!-- role="img" marks with a roving tabindex: the chart is one tab stop (DS-0161) -->
                <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
                <circle
                  class="node"
                  cx={n.cx}
                  cy={n.cy}
                  r="5"
                  style="fill:{n.color}"
                  tabindex={n.i === tabStop ? 0 : -1}
                  data-index={n.i}
                  role="img"
                  aria-label={nodeLabel(n.label, n.stage, n.rank)}
                  onfocus={() => {
                    focusIndex = n.i
                    show(n.label, n.stage, n.rank, n.cx, n.cy)
                  }}
                  onblur={hide}
                  onkeydown={(e) => onNodeKeydown(e, n.i)}
                  onmouseenter={() => show(n.label, n.stage, n.rank, n.cx, n.cy)}
                  onmouseleave={hide}
                />
              {/each}
            {/each}
          </g>

          <!-- direct series labels -->
          {#each endLabels as l}
            <text class="series-label" x={l.x} y={l.y} dy="0.32em">{l.label}</text>
          {/each}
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
          <span class="t-val">{active.stage} · rank {active.rank}</span>
        </div>
      {/if}
    </div>
  {/if}
</div>

<style lang="scss">
  .ss-bump {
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

    // Hover/focus ring the mark with a stroke instead of growing its radius, so neighbouring
    // marks and the tooltip anchor never shift.
    .node {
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

    // Text wears a text token, not the series hue: the label sits on its line's last node,
    // which already carries the colour, and a hue as text is not contrast-tuned.
    .series-label {
      font-family: var(--ss-font-mono);
      font-size: var(--ss-ui-xs);
      fill: var(--ss-fg);
      pointer-events: none;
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
  }
</style>
