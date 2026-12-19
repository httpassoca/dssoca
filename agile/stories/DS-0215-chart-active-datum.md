---
id: DS-0215
type: story
title: "Charts — tell the consumer which datum is active, and let it render the tooltip"
status: backlog
priority: low
tags: [ui, components, charts, tooltip, a11y, api]
depends_on: []
parent: null
epic: null
created: 2026-12-19
updated: 2026-12-19
---

## Description

As a consumer of dssoca, I want to know which datum of a chart the person is hovering or has
focused, and to put my own small template in its tooltip. Then a chart can drive the page around
it, like a side panel with the hovered person's films, and the tip can say what the data means
in the product's own words.

Today every chart (`Chart`, `BoxPlot`, `ScatterPlot`, `BumpChart`, `Heatmap`) keeps its active
datum private. It shows a tooltip in a fixed format (`Chart`: label + `x · y`; `BoxPlot`: label +
median, quartiles and range) and offers no callback. So a consumer that needs the active datum
has to read the chart's internal markup:

- passoca `/roulette/tierlist`, Off-gridness card (`TierlistOutliers.svelte`): first built on
  `Chart variant="bar"` and read each bar's `data-index` from `mouseover`/`focusin` on a
  wrapper. Now built on `BoxPlot`, which has no `data-index`, so it collects the `rect.box`
  elements and picks the column nearest the pointer on `pointermove` (so dots and whiskers
  count too) and the focused box on `focusin`. The side card shows that person's most off-grid
  films, and the chart's own tip can't list them.
- passoca's `HistoryChart` is hand-built in plain HTML for the same reason: each dot's tip needs
  a poster, a title and a picker.

These selectors are not API. A markup change in any release silently breaks them: the chart
still renders, but the side panel stays stuck on the first datum.

**Proposal (not locked; decide before implementing):**

- `onactive?: (datum: T | null, details: { reason: 'pointer' | 'focus' | 'leave' | 'blur' | 'escape' }) => void`
  on every chart, where `T` is that chart's datum (a `Chart` point with its series, a `BoxPlot`
  group with its stats, a scatter point, a bump node, a heatmap cell). It follows the repo's
  `details.reason` convention for changes the component makes itself, plus a matching `ss:*`
  event on the vanilla path.
- `tooltip?: boolean | Snippet<[T]>`: a snippet replaces the tip body. It is held to the
  DS-0144 scope guard: phrasing content only, no interactive elements, and the tip stays
  `aria-hidden` while the datum's own `aria-label` remains the accessible name.
- A per-datum `color` on `Chart` points, so a single-series bar chart can colour each bar (today
  colour is per series, and one series per bar turns each bar into a sliver of its band).
  It could be split into its own story.

## Acceptance criteria

- [ ] Every chart calls `onactive` with the datum on pointer enter and on focus, including the
      roving-tabindex arrow moves, and with `null` on leave, blur and Escape, each with its
      `reason`
- [ ] Hovering a chart's whole column or band counts, not only the mark, where the chart has
      bands (`Chart` bars, `BoxPlot`), so small marks are easy to hit
- [ ] A `tooltip` snippet renders in place of the default tip body for that chart. The datum's
      `aria-label` is unchanged and the tip stays non-interactive
- [ ] The vanilla path dispatches the matching `ss:*` event with the same datum and reason
- [ ] Tests: unit coverage for each chart's callback, reasons and snippet tip, plus axe
- [ ] Documentation updated (docs.config.ts component pages for all five charts)

## Notes

- Reported from passoca (`src/lib/components/Roulette/TierlistOutliers.svelte`, dssoca 0.22.0).
  The workaround and its risk are recorded in passoca's `CLAUDE.md`. Swap it for `onactive`
  once this ships.
- Related: DS-0144 (`Tooltip` snippet content and its non-interactive guard), DS-0184 to DS-0187
  (chart roving tabindex and tooltip a11y fixes).
