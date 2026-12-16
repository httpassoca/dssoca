/**
 * Categorical palette shared by the chart family (Chart, ScatterPlot, BoxPlot,
 * BumpChart) and Avatar. Built entirely from the terminal root slots so a
 * theme flip — or an imported custom palette — recolors every series.
 *
 * Order and length are stable API: Avatar's name-hash → index mapping depends
 * on them (a given name must keep its colour across releases), and chart
 * series keep their assigned colour by index.
 */
export const CHART_PALETTE = [
  'var(--ss-accent)',
  'var(--ss-blue)',
  'var(--ss-magenta)',
  'var(--ss-cyan)',
  'var(--ss-yellow)',
  'var(--ss-green)',
] as const

/**
 * Fixed stroke-dasharray cycle for line series (SVG user units). Series 0 is solid; the rest
 * cycle through distinct dash patterns so series never differ by colour alone (WCAG 1.4.1).
 * Shared by Chart (line/area) and BumpChart (when its direct labels are off).
 */
export const CHART_DASH_CYCLE: readonly string[] = ['', '6 4', '2 3', '10 3 2 3', '1 5', '12 6']
