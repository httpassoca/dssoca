import { type ComponentDoc, SIZE_PROP } from './types'

export const scatterPlot: ComponentDoc = {
  name: 'ScatterPlot',
  slug: 'scatter-plot',
  htmlExample: {
    props: {
      points: [
        { label: 'api', x: 12, y: 98 },
        { label: 'db', x: 40, y: 91 },
        { label: 'cache', x: 3, y: 99 },
      ],
      xLabel: 'latency ms',
      yLabel: 'uptime %',
    },
    behaviour: 'css',
    note: 'Rendered geometry: copy as-is. Hover tooltips are not wired by vanilla.js.',
  },
  tagline: 'Two-axis scatter with optional quadrants and bubble sizing.',
  description:
    'A token-driven scatter plot for comparing entities on two metrics at once. Each datum is a dot positioned by `x`/`y`, optionally sized by `size` (sqrt-scaled so area is true). Every point is drawn in the accent unless you pass `color` — use it for a real category, since each point is already named by its label. A label that would run past the right edge flips to the left of its dot, and the left gutter grows with the widest y tick label. Pass `xRef`/`yRef` to split the plane into quadrants and `quadrantLabels` to caption them — ideal for "high score vs low wins"-style comparisons. Axes use the padded data extent (not forced to zero), the chart is a single tab stop whose points (each `role="img"` named "label: x, y") are reached with the arrow keys, Home and End, and empty input shows an em-dash placeholder.',
  storyId: 'components-scatterplot--quadrants',
  notes:
    'Keyboard: the chart is one tab stop (roving tabindex). Tab lands on the last-focused point (the first by default); ArrowRight/ArrowDown and ArrowLeft/ArrowUp step through points in data order, and Home/End jump to the first/last. Each point is `role="img"` with an `aria-label` of "label: x, y" (using `xFormat`/`yFormat`). The visible point labels and the tooltip are `aria-hidden`, so nothing is announced twice, and Escape hides an open tooltip.',
  usage: `<script>
  import { ScatterPlot } from 'dssoca';

  const points = [
    { label: 'Ana', x: 8.9, y: 7.5, size: 27 },
    { label: 'Bruno', x: 8.5, y: 5.7, size: 14 },
    { label: 'Caio', x: 7.7, y: 4.5, size: 7 },
  ];
</script>

<ScatterPlot
  {points}
  xRef={8}
  yRef={5}
  xLabel="Consistency"
  yLabel="Power rating"
  quadrantLabels={{ tr: 'steady star', br: 'spiky' }}
/>`,
  props: [
    {
      name: 'points',
      type: 'ScatterPoint[]',
      desc: 'Required. Each point has a `label`, `x`, `y`, and optional `size` (bubble area) and `color` (defaults to the accent).',
    },
    { name: 'xLabel', type: 'string', desc: 'X axis caption drawn under the axis.' },
    { name: 'yLabel', type: 'string', desc: 'Y axis caption drawn rotated beside the axis.' },
    {
      name: 'xRef',
      type: 'number',
      desc: 'Dashed vertical reference line at this x (e.g. the median) — splits into quadrants.',
    },
    {
      name: 'yRef',
      type: 'number',
      desc: 'Dashed horizontal reference line at this y — splits into quadrants.',
    },
    {
      name: 'quadrantLabels',
      type: '{ tl?; tr?; bl?; br? }',
      desc: 'Corner captions for the four quadrants (reads best with xRef + yRef).',
    },
    {
      name: 'xDomain',
      type: '[number, number]',
      desc: 'Force the x domain; defaults to the padded data extent.',
    },
    {
      name: 'yDomain',
      type: '[number, number]',
      desc: 'Force the y domain; defaults to the padded data extent.',
    },
    {
      name: 'xFormat',
      type: '(x: number) => string',
      desc: 'Format an x value for ticks + tooltip.',
    },
    {
      name: 'yFormat',
      type: '(y: number) => string',
      desc: 'Format a y value for ticks + tooltip.',
    },
    {
      name: 'showLabels',
      type: 'boolean',
      default: 'true',
      desc: "Draw each point's label next to its dot.",
    },
    { name: 'height', type: 'number', default: '320', desc: 'Intrinsic drawing height in px.' },
    { name: 'width', type: 'number', default: '420', desc: 'Intrinsic drawing width in px.' },
    {
      name: 'fluid',
      type: 'boolean',
      default: 'false',
      desc: 'Stretch to the container width via the viewBox.',
    },
    {
      name: 'tooltip',
      type: 'boolean',
      default: 'true',
      desc: "Reveal a visual tooltip on hover/focus of a point (aria-hidden: the point's own label carries the same data). Escape dismisses it.",
    },
    {
      name: 'summary',
      type: 'string',
      desc: 'Screen-reader summary + accessible name; auto-generated when absent.',
    },
    SIZE_PROP,
  ],
}
