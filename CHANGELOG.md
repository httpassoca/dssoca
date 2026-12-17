# Changelog

All notable changes to **dssoca** are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Until `1.0.0`, minor versions
may include breaking changes (flagged **BREAKING**).

## [0.23.0] — Unslop polish — 2026-12-17

An unslop/impeccable polish pass over every part of the system (`DS-0209`): light-theme contrast,
focus in forced-colours mode, spoken names that match visible text, and layouts that fit phones.
No API is removed. Two things can change what you see: `Topbar`'s default brand now reads
`dssoca` and the sample defaults use neutral names. Plain-HTML users have three small markup
updates: `BottomNav` tabs, `SearchPalette` group roles and the `FileDrop` zone's
`aria-labelledby` (details below).

### Fixed

- **Tokens**: the shared semantic aliases (`--ss-fg-faint`, …) are re-declared on
  `[data-theme='light']`, so a light subtree nested in a dark page no longer inherits dark values.
  Light-theme `--ss-code-string/number/keyword/func` deepen 85% toward black (≥5.3:1 on
  `--ss-code-bg`, was ~3.8:1). `theme.css` grids (`.ss-metrics`, `.ss-grid-2`, `.ss-svc-grid`,
  `.ss-pageHead`) step down on narrow screens and `.ss-login-card` no longer forces sideways
  scroll at 320px.
- **`Badge`**: `brand` and `info` text meets AA in the light theme (was 3.95–4.44:1, now ≥5.5:1).
- **`Input`**, **`Select`**, **`DateField`**, **`NumberField`**, **`Textarea`**: focus draws a
  solid 2px band (red when invalid) that survives forced-colours mode; the hairline firms up on
  hover; placeholders are no longer italic.
- **`DateField`**: the calendar picker icon follows the theme and clears 3:1 (was ~1.6:1).
- **`Switch`**: the track edge reaches 3:1 so the thumb position reads at rest.
- **`SegmentedControl`**: the focus ring stays visible in forced-colours mode.
- **`RadioGroup`**: the group label uses the shared mono field micro-label.
- **`FileDrop`**: the drop zone's accessible name includes all of its visible text; hover cue;
  file sizes no longer flip under `dir="rtl"`.
- **`Button`**, **`ServiceCard`**: transitions name their properties instead of `all`.
- **`Link`**: the inline underline thickens with a transform instead of animating `height`.
- **`Image`**: the lightbox caption is readable in the light theme (2.3:1 → 7.6:1) and the page no
  longer scrolls behind an open lightbox.
- **`Card`**: an external card's link announces "(opens in a new tab)".
- **`Heading`**: the accent bar follows reading direction under `dir="rtl"`.
- **`Icon`**: `rotate` and `flip` combine instead of cancelling.
- **`BottomNav`**: tab names read the label first with a visually hidden ", N" count (plain HTML:
  drop the tab `aria-label`, add `<span class="sr-only">, N</span>` after `.label`); the active
  label meets AA in the light theme; the badge mirrors under RTL.
- **`SearchPalette`**: group roles move from the `<li>` to the inner `<ul>`; 2px input focus
  line; palette-derived scrim.
- **`Modal`**: the backdrop scrim derives from `--ss-black` instead of a fixed `rgba()`.
- **`Sidebar`**: the disclosure caret is the `Icon` chevron and mirrors under RTL.
- **`Topbar`**: below 520px the clock hides and the user control shrinks, so the bar fits phones.
- **`Tooltip`**: a closed tip takes no layout (it no longer widens the page); tip text uses
  `--ss-ui-sm`.
- **`Pagination`**: `size` and the size axis rescale the control.
- **`Toaster`**: the action button meets the 24px target.
- **`Accordion`**: the hint shrinks and wraps on narrow screens.
- **`LogStream`**: level and source colours meet AA on the light code surface; toolbar chips are
  ≥24px tall.
- **`TierList`**: tier letters meet AA on their tinted background in the light theme.
- **`ScatterPlot`**, **`BoxPlot`**: marks default to the accent instead of a colour per index
  (pass `color` for real categories); the left margin fits tick labels and the y caption;
  ScatterPlot labels flip at the right edge and quadrant captions meet AA.
- **`Chart`**: the left margin fits long y labels; crowded band axes thin their labels; points
  show a ring on hover instead of growing.
- **`BumpChart`**: end labels use the text colour and fit long names; lines get dash patterns when
  `showLabels` is false.
- **`Heatmap`**: hover outlines the cell instead of showing it at full intensity.
- **`Sparkline`**: the single-point marker is a square dot instead of a stretched ellipse.
- **`MetricTile`**: a leading ↑/↓ in `delta` is dropped, so the arrow is never doubled.
- **`Table`**: the sortable header click area is at least 24px tall.
- **`Topbar`**: the default brand reads `dssoca` (was `hubssoca`) and the default `user` is
  `admin@example.com`.
- **`Sidebar`**: the default groups' first item and default `active` are `dashboard` (was `hub`).
- **`LogStream`**: the built-in sample lines use neutral service names and hosts.
- **Docs**: running text fills the content column instead of wrapping at a narrow measure;
  sample data names no private project or host.
- **Docs**: phone navigation behind a Menu button; every guide page has a `<title>`; light-theme
  code is readable and scrollable boxes are keyboard-reachable; component pages render inline
  Markdown; landing actions are real links.
- **Inspirations**: no page scrolls sideways at 390px; logical properties throughout; spoken names
  match visible text; Spark profiles, the landing product shot, the board sprint and the gallery
  blurbs read as real products.

## [0.22.0] — Hover cards — 2026-12-02

`Popover` can now be a hover card, keeps itself inside the viewport, and `TierList` tiles that
hold images drag with the mouse again. Nothing is removed; press-mode `Popover` behaves as before
apart from the new collision avoidance.

### Added

- **`Popover`** hover mode (`DS-0206`): `openOn="hover"` makes it a hover card. Hovering the
  trigger (after a short intent delay) or focusing it shows the panel without moving focus, the
  pointer can cross onto the panel over an invisible bridge, and leaving both closes it after a
  grace period. A touch tap shows it. A press runs the new `onactivate`, e.g. to open a details
  view. New `onOpenChange` reasons: `hover`, `focus`, `leave`. Plain HTML: `data-open-on="hover"`,
  plus `data-ss-activate` and an `ss:activate` event. Hover mode keeps the open/close animation.
- **`Popover`** `avoidCollisions` (default `true`): when the panel opens it flips `side` / `align`
  toward the room and shifts along the inline axis, so it never overhangs the viewport.

### Fixed

- **`TierList`** (`DS-0207`): dragging a tile that holds an image now works with the mouse. The
  `<img>` started the browser's native image drag, which fired `pointercancel` and aborted the
  tile's pointer drag. Tiles cancel `dragstart`, and tile media is kept out of hit-testing. Same
  fix in `vanilla.js`.

## [0.21.0] — Behaviour core — 2026-11-25

Behaviour now lives in one framework-free core that both the Svelte components and `vanilla.js`
call (`DS-0197`), four components are new, and components say why they changed. Nothing is
removed and the rendered markup is unchanged; the behaviour differences are listed under
**Changed** and **Fixed**.

### Added

- **`Tabs`**: new component. The WAI-ARIA tabs pattern in one tag (`tabs` array plus a `panel`
  snippet): one tab stop with roving tabindex, arrows mirrored under RTL, Home/End, disabled
  tabs skipped, `activation="auto" | "manual"`. `onChange(id, { reason })` reports `press` or
  `key`. Plain HTML: `vanilla.js` toggles authored panels and emits `ss:change`.
- **`Popover`**: new component. A non-modal floating panel anchored to a trigger button
  (`trigger` snippet plus children), with `Menu`'s `side` / `align` placement. Opening moves
  focus into the panel; Escape returns it to the trigger; an outside press or tabbing out closes
  it. `onOpenChange(open, { reason })` reports `trigger`, `escape`, `outside` or `tab`. Plain
  HTML: `ss:openchange`, `openPopover()`, `closePopover()`.
- **`Checkbox`**: new component. A native checkbox drawn as a square box, with bindable
  `checked` and `indeterminate` (check glyph or dash), `label` / `labelHidden` and form
  `name` / `value`. Plain HTML: `ss:change`, `data-indeterminate`, `setCheckbox()`.
- **`RadioGroup`**: new component. Native radios sharing a `name` inside a labelled
  `role="radiogroup"`, square with a filled inner square for the selection; bindable `value`,
  per-option and group `disabled`, `vertical` / `horizontal`. Plain HTML: `ss:change`,
  `selectRadio()`.

Components that change their own state now say why: their callback receives a `details` object
with a `reason`, and the matching `ss:*` event on the plain-HTML path carries the same `reason`.
All of it is additive.

- **`Menu`**: new `onOpenChange(open, details)`; reasons `trigger`, `key`, `escape`, `tab`,
  `outside`, `item`. Plain HTML: new `ss:openchange` event with `{ open, reason }`.
- **`Modal`**: `onclose` receives `{ reason }`: `escape`, `backdrop`, `button` or
  `programmatic`. Plain HTML: new `ss:close` event with the same detail, and
  `closeModal(dialog, reason)` takes an optional reason.
- **`SearchPalette`**: `onopen` and `onclose` receive `{ reason }`: `shortcut` or `prop` on
  open; `escape`, `backdrop`, `close-button`, `select`, `shortcut` or `prop` on close.
- **`Switch`**: `onchange` and `ss:change` carry `reason`: `track` or `label`.
- **`SegmentedControl`**: `onChange` and `ss:change` carry `reason`: `press` or `key`.
- **`Pagination`**: `onchange` carries `reason`: `page`, `prev` or `next`.
- **`FileDrop`**: `onfiles` carries `reason`: `select`, `drop`, `remove` or `clear`.
- **`TierList`**: `onchange` and `ss:change` carry `reason`: `pointer` or `keyboard`.

### Changed

- **Behaviour core** (`DS-0197`). What a key press, a click or an outside press does is now
  decided in one framework-free place, `src/lib/core/`, and both the Svelte components and
  `vanilla.js` call it, instead of each carrying its own copy. Every interactive component is
  on it; the markup, classes and existing events are unchanged. A test asserting a callback was
  called with exactly one argument needs the new `details` added.
- **`Pagination`**: when Prev or Next reaches its bound and becomes disabled, focus moves to the
  current page button instead of being lost.
- **`Tooltip`**: a focus move that stays inside the tooltip no longer hides and re-shows the tip.

Sharing one core also aligned a few plain-HTML (`vanilla.js`) edge cases with the components:

- **`Menu`**: an item marked only with `aria-disabled="true"` is no longer activated by a click.
- **`SegmentedControl`**: with `aria-disabled="true"` on the root, arrow keys are ignored even
  when the segments are not natively disabled.
- **`Input`**: `clearInput()` does nothing on a readonly or disabled input.
- **`NumberField`**: a non-numeric `min`, `max` or `step` attribute is treated as absent, and a
  stepper press at a bound is a no-op.

### Fixed

Defects found in a browser pass (`DS-0201`, `DS-0205`). All four predate this release.

- **`Sidebar`**: a closed disclosure group no longer shows its children or leaves them in the tab
  order. The `.sublist { display: flex }` rule outranked the `hidden` attribute, so the closed
  list still rendered (and Tab from the parent landed on the first child). Storybook gains two
  stories with nested `children`.
- **`Modal`**: a backdrop click no longer leaves focus on `<body>`. The dialog closed on the
  pointerdown, focus went back to the opener, and the same click's mousedown then blurred it. It
  now closes on the click (a press that starts and ends on the backdrop), so focus stays on the
  opener. Same fix in `vanilla.js`. A drag from inside the panel to the backdrop still does not
  close.
- **`Topbar`**: ArrowLeft / ArrowRight in the tab strip follow the reading direction. Under
  `dir="rtl"` ArrowRight used to move to the tab on the left; the two keys now swap, as they do
  in `SegmentedControl` and `TierList`. ArrowUp / ArrowDown, Home and End are unchanged.
- **`SearchPalette`**: a backdrop click no longer leaves focus on `<body>` (`DS-0205`). The
  palette closed on the pointerdown, focus went back to the opener, and the same click's
  mousedown then blurred it. It now closes on the click (a press that starts and ends on the
  backdrop), so focus stays on the opener. A drag from inside the panel to the backdrop still
  does not close.

### Docs

- **Changelog on the docs site** (`DS-0196`). `/changelog` renders this file release by release,
  and every component page ends with its own changelog: what changed in that component, per
  release. Both are built from this file, so writing the release notes updates them; a bullet
  reaches a component's page by naming the component in backticks. History up to `0.20.0` was
  researched per component from the git history, pull requests and agile items.
- **GitHub repository link** in the docs top bar (icon and label) and on the landing page.
- `pnpm release` drafts a commit scoped to a component (`fix(switch): …`) as a bullet led by
  that component's name, keeps pending `[Unreleased]` notes on top of the new release, and
  updates the compare links.

## [0.20.0] — Accessibility & quality audit — 2026-11-13

A full Front-End Checklist audit of every component ([#139](https://github.com/httpassoca/dssoca/issues/139),
`DS-0161`): 58 findings in 30 components, all fixed. Several fixes change default behaviour; those
are listed first.

### Changed

- **BREAKING — `MetricTile`** (`DS-0191`) is no longer a live region by default. Pass the new
  `live` prop to announce updates; the whole tile is then one polite, atomic region, so an update
  reads as "label value delta" rather than a bare number.
- **BREAKING — `ServiceCard`** (`DS-0192`) is interactive only with `href` or `onclick`; without
  them it is a static group, not a focusable button. `spark` defaults to `[]` (shows "No data"
  rather than a made-up trend). The control is a stretched overlay named by name + status and
  described by host, latency, `meta` and the sparkline.
- **BREAKING — `Card`** (`DS-0183`) with `onclick` renders a stretched overlay `<button>`; the root
  is no longer `role="button"`, so nested actions are no longer inside a button. A titled card is
  `role="region"`.
- **`Table`** (`DS-0188`) renders `data-align="start" | "end"` (was `left` / `right`); `align`
  accepts `start` / `end` and still takes `left` / `right`. Alignment follows text direction.
- **`Sidebar`** (`DS-0181`): the rail toggle is named "Sidebar" with `aria-expanded` (was
  "Expand / Collapse sidebar" with `aria-pressed`). Degraded and down status is spoken, not
  colour-only. Ids are unique per instance.
- **`FileDrop`** (`DS-0173`) is named by its visible text ("Drop files here"), not "Upload files".
- **`Toaster`** (`DS-0179`): side positions anchor to the inline edge, so `top-right` renders top
  left under `dir="rtl"`.
- **`Modal`** (`DS-0178`): the `header` snippet receives `titleId` (`Snippet<[string]>`), so a
  custom header keeps the dialog named. Snippets that ignore the argument keep working.

### Added

- **Chart keyboard contract** (`src/lib/chart-nav.ts`): `Chart`, `BoxPlot`, `BumpChart`,
  `ScatterPlot` and `Heatmap` are each one tab stop; arrows, Home and End move between marks.
- **`Chart`** (`DS-0184`): `dashes` (default on) tells line and area series apart by dash pattern
  as well as colour, with matching legend keys; `endLabels` prints each series name at the end of
  its line. `CHART_DASH_CYCLE` is exported.
- **`Heatmap`** (`DS-0164`): a min→max legend when `showValues` is off.
- **`FileDrop`**: `onreject(files)`, and rejected files are announced.
- **`SearchPalette`** (`DS-0180`): `closeLabel` and `resultsText`; a visible close button below
  768px and an announced result count.
- **`lockScroll` / `unlockScroll`** exported from `dssoca/vanilla.js`: the reference-counted page
  scroll lock that `Modal` and `SearchPalette` share.
- **`MetricTile`**: `live`.

### Fixed

- **Focus rings** — `Switch`, `Input` (clear button), `NumberField` (steppers), `SegmentedControl`,
  `Table` (sort button), `Menu` (trigger) and `Pagination` replaced the base ring with a
  `--ss-primary-soft` glow at about 1.5:1. They now show a solid `--ss-primary` ring.
- **`Accordion`** (`DS-0162`): collapsed panels are `inert` and `visibility: hidden`; their content
  no longer stays in the tab order and the accessibility tree.
- **`Tooltip`** (`DS-0163`): `aria-describedby` goes on the focused trigger, not a wrapper that
  never takes focus. Escape closes the tip from anywhere and the pointer can move onto it.
- **`Heatmap`**: value text stays legible on every cell strength (was about 1.1:1 on strong cells).
- **Charts**: data marks are `role="img"` (Heatmap: `gridcell`), not buttons that do nothing;
  tooltips are hidden from assistive tech and close on Escape; `BoxPlot` labels include min / max.
- **`NumberField`** (`DS-0168`): steppers are `aria-disabled` at the bounds, so focus no longer
  drops to `<body>`; the value is announced.
- **`FileDrop`**: focus moves to a neighbour after Remove and Clear; 24px targets.
- **`Toaster`**: persistent polite and assertive live regions; focus is restored when a focused
  toast is dismissed; the timer does not resume while a toast has focus; 24px dismiss target.
- **`Link`** (`DS-0174`): inline links show an underline at rest; `noopener noreferrer` and the
  new-tab hint follow the real `target`; a custom `rel` is merged.
- **`Badge`** (`DS-0175`): a count-only badge is named by its count; a nameless dot is not `img`.
- **`Menu`** (`DS-0177`): without `label`, the menu is named by its trigger.
- **`Modal` / `SearchPalette`**: the page behind no longer scrolls.
- **`Topbar`** (`DS-0182`): the tab strip stays reachable when `active` matches no tab.
- **`LogStream`** (`DS-0190`): switched-off chips keep AA contrast; the log scroller is focusable;
  the empty state is no longer a nested live region.
- **`Icon`** (`DS-0176`): `paths` and `registerIcon` markup passes a defence-in-depth filter; the
  trust requirement is documented.
- **`Button`** (`DS-0165`): warns when `iconOnly` has no accessible name.
- **`TierList`** (`DS-0189`): the flip animation respects reduced motion; arrow keys and drag
  insertion mirror under RTL.
- **RTL** — logical properties replace physical `left` / `right` in `Input`, `Textarea`,
  `NumberField`, `DateField`, `Select`, `Switch`, `SegmentedControl`, `Table`, `Menu`, `Sidebar`,
  `Pagination`, `SearchPalette`, `Toaster`, `Topbar` and `ShortcutsHelp`; `SegmentedControl` arrow
  keys follow reading direction.

### Docs

- `CLAUDE.md` gains **Accessibility & quality rules** for every component change (`DS-0194`), and
  `test/unit/checklist-guards.test.ts` enforces the mechanical ones across all components.
- **Inspirations** (`DS-0195`): the twelve example pages and the gallery follow the new component
  markup and had a polish pass (quiet chrome, accent only where it matters, fewer badges).

## [0.19.0] — TierList, docs IA & mobile key caps — 2026-09-18

### Added

- **`TierList` component** (`DS-0159`, `DS-0160`) — labelled tier rows (S / A / B / C / D by
  default, or any `{ id, label, color? }` list) plus an unranked tray, holding one tile per
  item. Tiles move by **pointer drag** between and within rows (Pointer Events, so touch works;
  live reorder with a ghost under the pointer, commit on release) and by **keyboard** (Space
  picks up, arrows move — left/right within the row, up/down across rows, Home/End — Space
  drops, Escape cancels) with every step read out by a polite live region, so ranking never
  depends on dragging (WCAG 2.2 SC 2.5.7). Presentational: what a tile shows is your `tile`
  snippet; the result comes back as `placements` (tier id → ordered item ids) through
  `bind:placements` / `onchange`; `onselect` activates a tile (Enter / click); `readonly` shows
  someone else's ranking. Row accents are palette slots (accent, cyan, yellow, muted, red, …)
  as Badge-style washes — no colour literals; sizes read the new `--ss-tier-*` tokens
  (`src/styles/components/_tierlist.scss`). No runtime dependency: the pure model, move maths
  and wording live in `tierlist-core.ts`, shared with the **plain-HTML behaviour**
  (`dssoca/vanilla.js` now drives the rendered markup: same drag + keyboard paths, emits
  `ss:change` with `{ placements }`, `data-ss-readonly` makes it inert). Ported from the
  passoca roulette tierlist minus its app logic (posters, autosave, publish, export).
- **Inspirations gallery inside the docs** (`DS-0158`). `/inspirations` on the docs site lists
  every example website — same cards, blurbs, component chips and thumbnails as the GitHub Pages
  gallery — inside the docs layout and axes; each card opens its site on the Pages host in a new
  tab. The nav entry is internal now (Explore group) and search routes to it. One source of
  truth: `inspirations/manifest.json` feeds both galleries (the Pages gallery's cards are rendered
  into `index.html` at build time from it — adding a site is a folder + a manifest entry),
  drift-guarded by the root and docs test suites. Thumbnails are hot-linked from the Pages host
  with the striped placeholder as fallback.
- **`Card` `external` prop** (`DS-0158`) — with `href`, the overlay link opens in a new tab
  (`target="_blank"`, `rel="noopener noreferrer"`) and announces "(opens in a new tab)", matching
  Sidebar's `external`.
- **`Icon` `search` glyph** (`DS-0157`) — a magnifier, used by Topbar's command button on touch
  devices (below) and available to consumers like every other built-in.

### Changed

- **Inspirations gallery cards: head laid out as two rows** (`DS-0158`) — title with the ↗ at its
  end, then the kind on its own line — on both the Pages gallery and the docs gallery.
- **`Kbd` hides itself on keyboard-less devices — `hideOnMobile` prop, default `true`**
  (`DS-0157`; **behaviour change**). Key-cap chips are noise where the only input is a finger, so
  on `@media (hover: none) and (pointer: coarse)` viewports (phones, tablets) the chip is now
  `display: none` — a capability query, not a width, so a narrow desktop window keeps its hints.
  Pass `hideOnMobile={false}` where the chip _is_ the content rather than a hint; it then renders
  `data-hide-on-mobile="false"` on the root, which is also the plain-HTML opt-out (bare
  `<kbd class="ss-kbd">` markup gets the new default with no changes). `ShortcutsHelp` opts its
  rows out; `Topbar`'s command button swaps the hidden ⌘K chip for a decorative `search` glyph on
  those devices so the tap target never renders empty. Audit your own "Enter to send"-style
  sentences: the chip hides, the words around it are yours to hide. The Inspirations sites do
  exactly that.
- **Docs sidebar — grouped guide pages** (`DS-0156`). The flat run of nine links above the
  component list is now three labelled groups: **Getting started** (Introduction, Installation,
  Plain HTML & CSS), **Configuration** (Theming & config, Tokens, Theme Builder, Keyboard) and
  **Explore** (Inspirations, Color theory, All components). No page moved URL; `NAV` groups
  carry a stable `section` key plus a rendered `label`, and the search palette hints each
  page with its group. Membership is pinned by the docs tests.

### Fixed

- **Inspirations thumbnails on GitHub Pages** (hotfix after 0.18.0) — the screenshot script
  ran the Playwright CLI synchronously from the same process that serves the built site, so
  the browser's first request was never answered and the Pages run hung; the capture is
  asynchronous now, with a hard timeout, and the suite pins it.

## [0.18.0] — Inspirations & plain-HTML polish — 2026-09-06

### Added

- **Inspirations — example websites on the plain-HTML path** (`DS-0150`). Twelve hand-written
  sites under `inspirations/` (ops dashboard, social feed, dating app, team chat, SaaS landing
  page, personal blog, media tracker, storefront, mail client, kanban board, music player,
  account settings + sign-in), each plain HTML on `dssoca/vanilla.css` + `dssoca/vanilla.js`,
  self-contained (inline-SVG placeholders, no external assets), responsive and axe-checked, plus
  a gallery page with screenshot thumbnails (each opens the site in a new tab) and theme/size
  toggles that every opened page honours (`inspirations/assets/axes.js`). Deployed to
  **GitHub Pages** (<https://httpassoca.github.io/dssoca/>) by `.github/workflows/pages.yml` on
  every push to `main`: the run rebuilds `dist/`, vendors it into the site
  (`pnpm build:inspirations`) and captures the thumbnails with the Playwright CLI — nothing
  generated is committed. Local preview: `pnpm inspirations:dev`. Guarded by
  `test/unit/inspirations.test.ts` (page contract, folder ↔ gallery drift, every `ss-*` class
  present in the generated CSS, axe, layout-only page CSS) and built in CI. Not part of the npm
  package.
- **Sidebar `external` item flag** (`DS-0154`). `SideItem.external` (with `href`) renders the
  entry as a new-tab link — `target="_blank"`, `rel="noopener noreferrer"`, a trailing external
  glyph and an "(opens in a new tab)" announcement (also folded into the collapsed-rail name).
  The docs nav uses it for the Inspirations link.

### Changed

- Docs: "Inspirations" entry in the guide nav and the search palette (opens in a new tab), a
  pointer at the end of the _Plain HTML & CSS_ guide, README.

### Removed

- **BREAKING — the legacy `.ss-table` layout class in `theme.css`** (`DS-0149`), deprecated in
  0.17.0. It predated the `Table` component (whose root is also `.ss-table`) and shared its name.
  Use `<Table>` — or, in plain HTML, its markup with `dssoca/vanilla.css`.

### Fixed

Found while building the Inspirations pages (`DS-0150`):

- **Global link underline leaking into component anchors.** `theme.css` draws an animated
  `a::before` underline under every `<a>`; Sidebar items, BottomNav tabs, Topbar link tabs and
  skip link, Card `href` overlays, ServiceCard links and SearchPalette rows now cancel it in their
  own scoped CSS (so the reset ships in `vanilla.css` too). Previously a stray 1px primary line
  showed under nav items and along the bottom edge of linked cards.
- **Toaster host is a named landmark.** The `.ss-toaster` container (Svelte and the vanilla
  `toast` API) now carries `role="region"` — `aria-label` on a role-less `<div>` is an axe
  `aria-prohibited-attr` violation.
- **MetricTile contrast.** The unit suffix (`.small`) is `--ss-fg-muted` instead of a
  half-transparent fg, the negative `emphasis` chip lifts its text toward fg, and the period label
  inside a chip inherits the chip colour — all three failed WCAG AA (4.5:1) on the dark tile.
- **`vanilla.js` Input clear button honours `hidden`.** Input's `.clear` rule restates
  `display: none` for `[hidden]`, so the × no longer shows on an empty field in plain HTML.

## [0.17.0] — plain HTML & CSS consumption — 2026-09-06

### Added

- **`dssoca/vanilla.css` — every component's styles for plain-HTML pages** (`DS-0148`). A new
  stylesheet **generated in `prepack`** (`scripts/build-vanilla.mjs`) from the components' own
  compiled `<style>` blocks — never hand-written, so it cannot drift from the Svelte components.
  Each component is wrapped in a donut `@scope (.ss-root) to (<every other root>)` block so the
  unprefixed internal class names stay isolated in a global sheet (root-led selectors get a
  zero-specificity `:where(:scope)` prefix so they still match the root); `@keyframes` are hoisted; the
  four `:global()` rules are emitted root-anchored. The markup contract is the exact DOM the Svelte
  components render. Load it **after** `theme.css` / `tokens.css`. Requires CSS `@scope`
  (Chrome/Edge 118+, Safari 17.4+, Firefox 2026+) — no fallback.
- **`dssoca/vanilla.js` — small, dependency-free behaviours for that markup** (`DS-0148`). An ES
  module (relative imports only, loads straight from jsDelivr) that wires, via document-level
  event delegation: Modal (`data-ss-modal="#id"` openers, `data-ss-dismiss`, backdrop click,
  `data-ss-static` / `data-ss-no-esc`), Accordion (`data-ss-multiple`), Menu, Tooltip (basic
  placement, no collision engine), Switch, SegmentedControl (`data-value`), Input clear,
  NumberField steppers and Textarea autosize fallback; bubbling `ss:change` / `ss:select` events;
  a framework-free `toast` / `toasts` API with the same names and defaults as the Svelte one
  (renders the Toaster DOM; swipe-to-dismiss not ported); `iconSvg` / `hydrateIcons` for
  `<span data-ss-icon="name">` placeholders; `mount(root)`; and re-exports of
  `applyDesignConfig` & friends.
- **CSS-only Spinner** in `vanilla.css`: `steps()` keyframes generated from `SPINNER_VARIANTS`
  drive `.frame:empty::before`; pick the glyph set with `data-variant` on the root.
- **`src/lib/icons.ts` and `src/lib/spinner-frames.ts`** now hold `BUILTIN_PATHS` / `registerIcon`
  and `SPINNER_VARIANTS`; `Icon.svelte` / `Spinner.svelte` re-export them, and `toast-core.ts`
  holds the toast types + timer shared by both stores. Public API unchanged.

### Changed

- The three unprefixed component `@keyframes` (`pulse`, `skeleton-pulse`, `sk-shimmer`) are now
  `ss-logs-pulse`, `ss-metric-skeleton-pulse`, `ss-svc-shimmer` so they are safe in a global
  sheet (Svelte hash-scoped them before; no visual change).

### Deprecated

- **The global `.ss-table` layout class in `theme.css`** (`DS-0148`) — it predates the `Table`
  component, whose root shares the name. Unchanged in 0.17.0, **removed in 0.18.0** (`DS-0149`).
  Use `<Table>` or its markup + `vanilla.css` (loaded after `theme.css`).

### Docs

- **New guide: Plain HTML & CSS** (`/vanilla`) — install (npm + CDN), load order, the `@scope`
  browser floor, the `data-ss-*` contract, the `toast` API, icons, the CSS-only list, caveats.
- **Every component page gains an HTML section** whose markup is produced at docs build time by
  server-rendering the real component (`+page.server.ts` + `svelte/server`), with the scoping
  hashes stripped and the vanilla hooks added — so snippets can never drift. Each component doc
  declares an `htmlExample` (props + snippets + `behaviour: 'js' | 'css'`), enforced by
  `pnpm docs:test`. README, `DESIGN.md` and `CLAUDE.md` replace the 0.3.0 "hand-rolling
  `.ss-btn` no longer works" policy with the vanilla policy. A live HTML playground is a planned
  follow-up.

## [0.16.0] — collision-aware tooltips, keyboard-friendly docs — 2026-08-30

### Added

- **`Tooltip` avoids viewport collisions** (`DS-0146`) — `placement` is now the _preferred_ side.
  On open (and on scroll/resize while open) the tip measures the room around its trigger inside the
  viewport and any `overflow`-clipping ancestor, flips to the opposite side, then to the
  perpendicular side with more room (or the roomiest side if nothing fits), and finally shifts along
  the cross axis so it never overhangs the edge. Manual `getBoundingClientRect` math — no dependency,
  no CSS anchor positioning yet (noted as a future enhancement). The resolved side is exposed as
  `data-placement` on the root; a new `avoidCollisions` prop (default `true`) pins the tip to
  `placement` when `false`. No visual change when the preferred side fits.

### Docs

- **The docs site is keyboard-friendly and searchable** (`DS-0147`) — it now dogfoods the
  library's keyboard layer: dssoca `Topbar` replaces the hand-rolled header (⌘K chip),
  `SearchPalette` is the site search + command surface (every page and component — props, slug,
  category and tagline are searchable — plus actions: toggle theme, cycle size, shortcuts help, copy
  install command, GitHub, Storybook), and `ShortcutsHelp` is mounted in editable mode with
  overrides persisted in `localStorage`. Site bindings go through the shortcut registry:
  `mod+k` · `/` · `?, mod+/` · `shift+d` (theme) · `shift+s` (size); deliberately no
  single-letter go-to keys. The `/keyboard` guide gains a "Try it on this site" section.

## [0.15.0] — richer tooltips, fullscreen modals — 2026-08-16

### Added

- **`Tooltip` accepts a rendered template** (`DS-0144`) — `text` widens from `string` to
  `string | Snippet`, so a tip can hold a small template (a `<code>` path, a `Kbd` chip, an
  emphasised label) instead of one flat string. A snippet renders inside the same tip element, so
  the `aria-describedby` contract is unchanged: the accessible description stays whatever the tip
  contains. Existing `text="…"` call sites are unaffected. Markup only, not interaction — the tip
  keeps `pointer-events: none` and stays `hidden` while closed, per the WAI-ARIA tooltip pattern, so
  snippets must be non-interactive **phrasing content** (`code`, `strong`, `kbd`, `br`, `Icon`);
  interactive hints belong in a click-triggered toggletip/popover. `.tip` now uses `display: block`
  so wrapped/multi-line content lays out correctly.
- **`Modal` fullscreen variant** (`DS-0145`) — new `fullscreen` prop (default `false`) fills the
  viewport instead of rendering a centred, capped panel: header and footer stay pinned, the body
  owns the scroll, and `100dvh`/`100dvw` (with a `vh`/`vw` fallback) keeps mobile browser chrome
  from overshooting. A boolean rather than a `size="full"` value, since `sm|md|lg` is a design axis
  and "full" is a layout mode — in this mode the size variants go inert. Responsiveness stays with
  the caller (`fullscreen={width < 640}`). Note that a full-bleed panel leaves no backdrop area to
  hit, so `closeOnBackdrop` is unreachable there — the close button and Esc are the exits.

### Changed

- **Releases publish via npm Trusted Publishing** (`DS-0143`) — creating the GitHub release now
  triggers `.github/workflows/release.yml`, which OIDC-authenticates to npm (no token, no OTP) and
  runs `pnpm publish --access public --provenance`. A guard step asserts the tag matches
  `package.json`. Manual publishing still works as a fallback.

## [0.14.0] — preset terminal themes — 2026-07-12

### Added

- **Preset terminal palettes** (`DS-0142`) — six ready-made 19-slot palettes ported from
  well-known terminal themes, shipped as `PRESET_THEMES` + `presetPalette()` (new
  `src/lib/presets.ts`, re-exported from the package root): **Dracula** (light = the official
  Alucard Classic), **Tokyo Night** (Night + Day), **Gruvbox** (dark + light), **Nord**
  (dark-only), **Solarized** (dark + light), and **Coffee** (the author's light-only site theme).
  `presetPalette('dracula')` resolves to a full `Palette` for the existing
  `applyDesignConfig({ palette })` / `paletteToCss()` paths; single-mode presets mirror their one
  side into both themes so a theme flip keeps the colors. Fidelity policy (documented in
  `docs/themes.md` → _Preset palettes_): hue slots upstream-verbatim, neutral slots role-mapped to
  the dssoca conventions from each theme's own official colors, and slots failing the WCAG 2.2 AA
  corrector checks nudged along OKLCH lightness only (each carries an `// AA-fixed from #…`
  comment; contrast targets pinned by `test/unit/presets.test.ts`).
- **Theme Builder preset examples** — the docs Theme Builder's preset row now includes the six
  terminal presets after the seed swatches: picking one loads the full upstream palette as slot
  overrides (all 19 slots marked `edited`, each still hand-tunable, export works as usual), while
  the seed presets keep deriving fresh mono palettes.

### Fixed

- **Theme Builder preset buttons** — added the missing gap between the color swatch dot and the
  label (`margin-inline-end` on the dot; both render inside `Button`'s gap-less `.label` span).

## [0.13.0] — keyboard shortcuts + SearchPalette — 2026-07-12

### Added

- **`SearchPalette` component** (`DS-0133`) — a Cmd/Ctrl+K search & command palette: modal
  combobox over a grouped listbox, built on the native `<dialog>` like Modal (focus trap, Esc,
  backdrop, top layer) with the APG combobox pattern (focus stays on the input, options referenced
  via `aria-activedescendant`). Generic `items: T extends SearchPaletteItem` (id / label / hint /
  href / group / keywords / disabled), internal substring filter (`filter={false}` + bindable
  `query` for consumer-owned filtering), native `<a>` navigation for `href` items (Enter clicks
  the real link so the router intercepts it), `onselect` (return `false` to keep it open) /
  `onopen` / `onclose` callbacks, `item` / `empty` / `footer` snippets, `size` prop, and a global
  toggle shortcut (`shortcut?: 'mod+k' | false`).
- **Keyboard shortcut registry** (`DS-0136`) — new `shortcuts` singleton for app-level shortcuts:
  `add()` with a tinykeys-style grammar (`mod+k`, comma alternatives like `'?, mod+/'`; `mod` = ⌘
  on Apple platforms, Ctrl elsewhere), reactive `items` for display, and WCAG 2.1.4 mechanics in
  the box — global `enabled` / `characterKeys` kill switches, per-shortcut `setEnabled()` /
  `remap()` (with `remap(id, null)` restoring the default), and serializable
  `getOverrides()` / `applyOverrides()` / `resetOverrides()` for persistence. One lazy `window`
  keydown listener serves all registrations, with input/contenteditable guarding, IME + repeat
  skipping, and suppression of global shortcuts while a modal `<dialog>` is open. Also ships the
  `shortcut()` attachment (`{@attach}` registration with `scope: 'focus'` support) and pure
  `formatShortcut()` / `ariaKeyshortcuts()` formatters.
- **`Kbd` component** (`DS-0137`) — display-only key-cap chip for shortcut hints. Renders a combo
  from the shortcut grammar as MDN-style nested `<kbd>` key caps with per-platform rendering
  (`format="glyph"` default: ⌘⇧ concatenated on Apple, `Ctrl+K` words elsewhere; `format="label"`
  for always-words), comma alternatives joined by a muted "or", and a full-word `aria-label` on
  glyph roots (⌘ reads poorly in AT). `platform` prop overrides auto-detection (SSR-stable:
  `'other'` first paint, corrected client-side); `size` prop + `'Kbd'` in `COMPONENT_NAMES`;
  raw-content escape hatch (`<Kbd>F12</Kbd>`). Registers nothing — pair it with the shortcut
  registry and `ariaKeyshortcuts()` on the owning control.
- **`ShortcutsHelp` component** (`DS-0138`, `DS-0141`) — the GitHub/Slack-style "?" shortcuts
  overlay, always in sync with the live registry: a section per `group`, `Kbd` key caps showing
  the effective (remapped) combos, disabled rows struck through with a visible "(off)", and a
  `groupOrder` prop. Composes `Modal` (native `<dialog>` focus trap / Esc / backdrop / focus
  return) and self-registers its own hotkey (default `'?, mod+/'`, id `ss:shortcuts-help`) through
  the registry, so it is itself disable-able and remappable. With the `editable` prop the overlay
  doubles as the built-in WCAG 2.1.4 settings UI: per-row enable Switch (`setEnabled`), a Change
  button that records the next keydown as the new binding (validated through the combo grammar,
  reserved browser combos rejected, Escape cancels, other shortcuts suppressed while recording),
  per-row Reset (`remap(id, null)`), the global single-key kill switch (`characterKeys`), and
  Restore defaults (`resetOverrides`) — with live-region announcements throughout.
- **`Switch` `labelHidden` prop** (`DS-0141`) — visually hides the `label` while keeping it as
  the accessible name, for dense settings rows where the visible context sits elsewhere (used by
  editable ShortcutsHelp's per-row switches).

### Changed

- **Peer dependency: `svelte` is now `^5.29.0`** (was `^5.0.0`) — the `shortcut()` attachment is
  typed against `svelte/attachments`, introduced in Svelte 5.29 (`DS-0136`).
- **Topbar and SearchPalette `mod+k` is now registry-backed and platform-narrowed** (`DS-0139`).
  Both components register their global shortcut through the `shortcuts` registry (ids
  `ss:topbar-command` / `ss:search-palette`) instead of hand-rolled `window` listeners: they list
  in ShortcutsHelp, obey the global `enabled` switch and per-shortcut
  `setEnabled()` / `remap()` (closing their WCAG 2.1.4 gap), unregister on unmount /
  `onCommand` unset / `shortcut={false}`, and collide deterministically (last registered wins,
  with a dev warning — give the chord to exactly one component). **Behavior change:** `mod+k`
  fires on the platform modifier only — Ctrl+K no longer triggers them on macOS (Cmd+K remains),
  matching Slack/Linear/GitHub convention; Topbar's `aria-keyshortcuts` is now platform-true
  (`Meta+K` on Apple, `Control+K` elsewhere, was the untruthful `Meta+K Control+K`) and its ⌘K
  chip renders through `Kbd`. Either-modifier die-hards can restore the old reach with
  `shortcuts.remap('ss:topbar-command', 'mod+k, ctrl+k')` (same recipe for
  `ss:search-palette`).

## [0.12.0] — monochromatic terminal color rework + DS-0107 component polish — 2026-07-11

### Added

- **Monochromatic 16-slot terminal palette** (`DS-0125`/`DS-0126`). The color surface is rebuilt as
  two layers: a generated root layer of 19 slots per theme — the 16 ANSI colors + `--ss-bg` /
  `--ss-fg` / `--ss-accent` — authored in OKLCH and seeded from the brand green `#66ef73` (dark
  accent byte-identical), plus a semantic layer where every existing `--ss-*` token derives from
  the slots via `var()`/`color-mix()`. Neutrals are hue-tinted toward the accent; the dark page
  background follows the **complement rule** (the accent's complementary hue at ~1.3% chroma —
  lime reproduces the original `#100f10` exactly); the six hue slots lean toward the accent with
  red↔green held ≥45° apart for diff legibility. Every text-role slot holds WCAG 2.2 AA (≥4.5:1)
  on `--ss-bg` **and** `--ss-bg-elev` in both themes, asserted mathematically in tests. Regenerate
  with `pnpm gen:palette` (recipe in `scripts/lib/palette.mjs`; a drift-guard test pins the
  committed values).
- **Custom palette import** (`DS-0127`). `applyDesignConfig({ palette })` accepts a
  `Palette` (`{ dark, light }` × 19 slots): the active theme's values are written as inline custom
  properties and re-written on every call (theme flips are never masked); `palette: null` clears
  back to the stylesheet. New `paletteToCss()` emits the zero-JS/SSR override block. `PALETTE_SLOTS`
  and `Palette`/`ThemePalette`/`PaletteSlot` types exported.
- **`CHART_PALETTE`** (`DS-0128`) — the categorical palette shared by Chart / ScatterPlot / BoxPlot /
  BumpChart / Avatar, exported from the package root (`[accent, blue, magenta, cyan, yellow,
green]`; order + length are stable API).
- **Docs: interactive Theme Builder** (`DS-0129`) — a `/theme-builder` page in the documentation app
  deriving full palettes from any accent with the same generator math, with a live preview on real
  components, a WCAG corrector with one-click lightness fixes, and `applyDesignConfig` + CSS
  exports. Plus a new **Color theory** guide page (`DS-0132`) explaining the system's philosophy.

- **Configurable default `Spinner` variant** (`DS-0108`). `dssocaConfig` gains a `spinner` axis and
  `resolveSpinnerVariant()`; `<Spinner>` (and `Button` `loading`) use the configured default when no
  `variant` is set, overridable per usage.
- **`Icon` fixed size scale + `chevron` glyph** (`DS-0109`, `DS-0110`). The Icon `size` prop is a
  fixed scale `xs 12 / sm 16 / md 20 / lg 24` (adds `xs`); a new centered `chevron` glyph was added
  to the icon set.
- **`Accordion` `overflow` prop** (`DS-0117`) — `'truncate' | 'wrap'` (default `wrap`) controlling
  how the header label behaves when it exceeds the available width.
- **`--ss-gap-xs` spacing token** (`DS-0124`) — md 6 / sm 4 / lg 8 (below `--ss-gap-sm`); the
  `FileDrop` files list now uses it.
- **Coordinated inner sizes** (`DS-0111`) — a documented convention (see `DESIGN.md`) where a
  component passes its resolved size to nested `Icon`/`Spinner`, so a `sm` component renders `sm`
  internals and spacing in lockstep.
- **Storybook** — the full `Icon` control surface is now wired so every control drives the icon
  (`DS-0118`), and Card/Modal footer-action examples were added (`DS-0123`).

### Changed

- **BREAKING — status hues carry new values** (`DS-0126`). `--ss-red` / `--ss-yellow` / `--ss-blue`
  / `--ss-cyan` are now terminal slots leaned toward the accent (no longer the old neon set), and
  new `--ss-green` / `--ss-magenta` slots exist. `--ss-purple` → `--ss-magenta` and `--ss-lime` →
  `--ss-green` ship as deprecated aliases for one minor (removal tracked in `DS-0130`).
- **BREAKING — `--ss-primary-rgb` / `--ss-red-rgb` removed** (`DS-0126`). Comma-triplet tokens
  cannot chain through `var()`, so they would silently ignore an imported palette. Migrate:
  `rgba(var(--ss-primary-rgb), .06)` → `color-mix(in srgb, var(--ss-accent) 6%, transparent)`;
  `rgba(var(--ss-red-rgb), .22)` → `color-mix(in srgb, var(--ss-danger) 22%, transparent)`.
- **BREAKING — `Button` `loading` widened to `boolean | SpinnerVariant`** (`DS-0113`). The button's
  loading affordance now renders the shared `<Spinner>` instead of the bespoke inline ring (the
  `ss-btn-spin` keyframe and `.spinner` ring CSS were removed). `loading={true}` resolves to the
  configured default Spinner variant (`resolveSpinnerVariant()`, default `boxBounce2`); pass a
  `SpinnerVariant` string (e.g. `loading="pipe"`) to override it for one button. **Migration:**
  existing `loading` / `loading={true}` / `loading={false}` call sites keep working unchanged — only
  the prop's TS type and the rendered glyph (spinning ring → cli-spinners glyph) change. The spinner
  inherits the button's size tier and reduced-motion handling from `Spinner`; its `role="status"` is
  suppressed so the button stays the single live-region.
- **BREAKING — `Badge` redefined to six semantic tones** (`DS-0119`). The `tone` union changes from
  the homelab-flavoured `up`/`deg`/`down`/`maint`/`info`/`neutral` to `brand` / `neutral` /
  `positive` / `caution` / `critical` / `info`, and the **default tone moves from `info` to
  `neutral`**. Each tone now renders a theme-aware background, border, **and an explicit foreground**
  that meets WCAG 2.2 AA (≥4.5:1 on the page background) in both `data-theme` values. **Migration —
  value names:** `up`→`positive`, `deg`→`caution`, `down`→`critical`, `info`→`info`,
  `neutral`→`neutral`; `maint` is dropped (no successor) and its accent slot becomes the new
  `brand` tone. **Migration — token names:** `--ss-badge-up-*`→`--ss-badge-positive-*`,
  `--ss-badge-deg-*`→`--ss-badge-caution-*`, `--ss-badge-down-*`→`--ss-badge-critical-*`,
  `--ss-badge-maint-*`→`--ss-badge-brand-*`; `--ss-badge-info-*` / `--ss-badge-neutral-*` are
  retained; every tone gains a new `--ss-badge-<tone>-fg` token.
- **BREAKING — `Badge` dismiss removed** (`DS-0120`). The `ondismiss` prop and the trailing
  `<button class="x">×</button>` dismiss control are gone; `Badge` now renders **no interactive or
  focusable element** in any prop combination — it is strictly a presentational status/category
  indicator. The `label`-names-the-dismiss-button coupling is removed; `label` is retained purely as
  the accessible name for dot-/count-/label-less badges (WCAG 1.4.1). **Migration:** a removable,
  interactive chip is a separate concern — use a dedicated Tag/Chip primitive, not `Badge`.
- **`Badge` vertical padding removed** (`DS-0121`). `--ss-badge-py` is dropped from all size tiers;
  the badge now pads `0 var(--ss-badge-px)` and derives its height from content + an explicit
  `line-height`, so badges sit compactly inline with adjacent text. Internal chip-like paddings in
  `Topbar` / `LogStream` / `ServiceCard` that previously read `--ss-badge-py` now read the new
  `--ss-chip-py` (same sm 3 / md 5 / lg 7 values), so their rendering is unchanged.
- **Global `--ss-icon` scale increased** (`DS-0109`) to sm 16 / md 20 / lg 24 (was 14 / 16 / 20), so
  icons auto-sized inside controls grow one step.
- **`Accordion` chevron** now renders via the shared `<Icon>` glyph (`DS-0110`) instead of a
  CSS-border caret, centered so its open/close rotation pivots without vertical drift.
- **`BottomNav` top separator** is drawn with `box-shadow: 0 -1px 0 var(--ss-line)` instead of a
  layout `border-top` (`DS-0122`), so it no longer affects the bar's height.

### Fixed

- **`Topbar` active-tab wash was hardcoded** to the dark-mode brand green (`rgba(102, 239, 115,
.06)`) and did not flip with the theme; it now derives from the accent slot like the other nav
  washes (`DS-0128`).

- **`Button` height is invariant to leading/trailing icons** (`DS-0112`) — an icon affix is clamped
  to the text line-box and no longer grows the control.
- **`Button` loading state is centered** (`DS-0114`) — no stray empty label span.
- **`Accordion` panel padding is present from the first reveal frame** (`DS-0115`) — content animates
  as a stable, already-padded block instead of snapping in.
- **`Accordion` chevron alignment** (`DS-0116`) — the disclosure indicator stays centered with no
  vertical drift between open and closed states.

## [0.11.0] — geossoca stats-dashboard charts — 2026-06-15

Four data-viz primitives (`DS-0102` epic) the _geossoca_ performance dashboard needs, built in the
design system so any consumer benefits. Each is token-driven, keyboard-accessible (focusable data,
hover/focus tooltip, screen-reader summary, em-dash empty state), and reuses the existing `Chart`
runtime dependencies (`d3-scale` / `d3-shape` / `d3-array`) — no new dependencies. All read the
`size` axis via `resolveComponentSize`, and ship with a Storybook story, Vitest + axe tests, and a
docs page.

### Added

- **`ScatterPlot`** (`DS-0103`): two-axis scatter with optional quadrant reference lines
  (`xRef` / `yRef` + `quadrantLabels`) and sqrt-scaled bubble sizing. Axes use the padded data
  extent (not forced to zero); points carry direct labels. Drives the "skill vs consistency" and
  "win-rate vs avg-score" comparisons.
- **`BoxPlot`** (`DS-0104`): box-and-whisker distribution (Tukey whiskers) with an optional
  beeswarm overlay of every value (deterministic jitter, SSR-stable). Compares each player's score
  spread — a short box reads as a steady player.
- **`BumpChart`** (`DS-0105`): ranking-over-stages chart — finishing rank (1 at the top) across an
  ordered sequence, with direct series labels at the line ends. Shows who led across a session's
  games.
- **`Heatmap`** (`DS-0106`): value-intensity matrix with row/column headers; cell opacity encodes
  value over `var(--ss-primary)`, `null` cells stay blank (e.g. the diagonal). Renders the 4×4
  head-to-head win grid.

## [0.10.0] — geossoca component gaps — 2026-06-15

Eleven new components (`DS-0090` epic), built to fill the gaps a new consumer — the _geossoca_
score-tracker app — needs. Each ships with a Storybook story, Vitest + axe tests, and a docs page,
and reads the `size` axis via `resolveComponentSize`.

### Added

- **`Chart`** (`DS-0091`): D3-backed multi-series chart — `line` / `area` / grouped `bar`, with
  axes, a legend, and keyboard-accessible hover/focus tooltips. Accepts `number | string | Date`
  x-values (band / linear / time scales).
- **`Table`** (`DS-0092`): typed column defs (align, numeric, `format`, cell snippet), client-side
  sortable headers (`aria-sort`), and an empty-state slot.
- **`Select`** (`DS-0093`): styled native `<select>` reusing the Input field chrome; flat options
  or `<optgroup>`s, label / hint / error wiring.
- **`Modal`** (`DS-0094`): native `<dialog>` — focus trap, `Esc` / backdrop close, title + footer
  snippets, and a `danger` styling hint.
- **`DateField`** (`DS-0095`): styled native `<input type="date">` with `min` / `max`, on the
  shared field chrome.
- **`FileDrop`** (`DS-0096`): drag-and-drop file picker with click-to-browse, `accept` filtering,
  and selected-file display; keyboard operable.
- **`NumberField`** (`DS-0097`): numeric input with stepper buttons, `min` / `max` / `step`
  clamping, and a monospace value.
- **`Tooltip`** (`DS-0098`): hover / focus tooltip (`role="tooltip"`, `aria-describedby`),
  reduced-motion safe.
- **`Avatar`** (`DS-0099`): square initials-or-image avatar with a deterministic palette colour
  hashed from the name.
- **`Pagination`** (`DS-0100`): windowed page controls (prev / next, ellipses, `aria-current`).
- **`Switch`** (`DS-0101`): accessible toggle (`role="switch"`) with a square track + thumb and
  keyboard support.

### Dependencies

- **First runtime dependencies.** `Chart` adds the modular `d3-scale`, `d3-shape`, and `d3-array`
  packages (tree-shakeable). Every other component remains dependency-free.

### Docs

- Per-component pages, the `/components` overview live previews, the category map, the nav, and the
  landing-field curation all updated for the eleven new components.

## [0.9.0] — adoption gaps & tooling hardening — 2026-06-12

Everything the passoca migration revealed as missing (`DS-0079` epic), plus the quality-scan
tooling pass (`DS-0066` epic).

### Added

- **New components** (`DS-0083`–`DS-0086`): `Heading` (display recipe via tokens), `Container`
  (page-width wrapper), `Textarea` (Input's multiline twin with autosize), and `Spinner` —
  10 squared cli-spinners (MIT) text-frame variants, cycling via `$effect`, static under
  reduced motion.
- **`Topbar`** (`DS-0080`–`DS-0082`): link tabs (`{id,label,href}` → real `<a>` with
  `aria-current`; `string[]` still works), optional chrome (`services`/`clock` props, ⌘K chip
  only with `onCommand`), and a responsive scrolling tab strip.
- **`Icon`** (`DS-0087`): 7 new built-in glyphs — `home`, `briefcase`, `folder`, `github`,
  `linkedin`, `language`, `color-swatch`.
- **`Menu`** (`DS-0088`): per-item leading visuals — snippet / swatch / emoji with documented
  precedence.
- **`dssoca/tokens.css`** (`DS-0089`): tokens-only stylesheet entry; `theme.css` output stays
  byte-identical.
- **API additions** (`DS-0078`): `disabled` on `Link` and component-wide on `SegmentedControl`
  and per-item on `BottomNav`; `ariaLabel` on `Topbar` and `EmptyState`. Naming + disabled-state
  conventions written into `DESIGN.md`.
- **Tests** (`DS-0070`/`DS-0071`): +127 tests — parameterized sm/md/lg coverage for every
  component, a size-cascade integration suite, theme-application tests, per-component axe
  coverage, keyboard interaction tests; v8 coverage configured with thresholds
  (lines 89 / statements 88 / functions 90 / branches 76).
- **Tooling — lint** (`DS-0075`): ESLint (flat config: `eslint-plugin-svelte` +
  `typescript-eslint` + `eslint-config-prettier`) and Prettier (`prettier-plugin-svelte`) with
  `lint` / `format` / `format:check` scripts; rule severities tuned to the current tree as an
  adoptable baseline.
- **Tooling — CI** (`DS-0075`): CI now also runs lint, `format:check`, svelte-check (blocking —
  `pnpm check` is clean), the docs suite (`pnpm docs:test`), a Storybook build, and collects v8
  test coverage (uploaded as an artifact).
- **Tooling — release** (`DS-0077`): `scripts/release.mjs` (`pnpm release`) validates the
  version bump against the last tag, checks the git-flow `release/<x.y.z>` branch, drafts a
  changelog stub from conventional commits, and prints the tag/publish/back-merge steps —
  publishing now documents `--provenance`.

### Fixed

- **SSR safety** (`DS-0067`): `window`/`document` listeners in `Topbar`/`Menu` are
  environment-guarded; `Menu`'s outside-click handler null-checks its elements; `Accordion`
  ids derive from `$props.id()` (SSR-stable) instead of `Math.random()`.
- **Image lightbox** (`DS-0078`): the focus trap now excludes disabled focusables and
  `tabindex="-1"` elements (the backdrop no longer participates).
- **BottomNav badge**: hardcoded `#001b04` text → `var(--ss-fg-on-primary)` (`DS-0069`).
- Repo-wide Prettier formatting applied; whole-tree `pnpm check` is clean (0 errors).

### Changed

- **Tokenized chrome** (`DS-0068`): BottomNav badge metrics (`--ss-bottom-nav-badge-*`) and
  LogStream viewport/column metrics (`--ss-log-min-h/max-h/t-w/lvl-w`) are size-aware tokens
  (md = the former px, visually unchanged); ServiceCard/Sidebar/Topbar gaps read spacing
  tokens; Toaster's fly duration reads `--ss-dur-fast`; Sparkline's height fallback reads
  `--ss-icon`.
- **Theming** (`DS-0069`): light `--ss-primary` darkened `#157f3b` → `#147c3a` for WCAG 2.2 AA
  (4.46:1 → 4.64:1); new per-theme `--ss-code-overlay`; explicit light selection overrides;
  `color-scheme` set per theme (ships in `tokens.css` too).
- **Storybook** (`DS-0074`): every component prop exercisable via controls across 18 stories,
  intro/overview MDX page, story-level a11y error params on interactive components.
- **Docs** (`DS-0072`/`DS-0073`): full `--ss-*` token inventory documented (176 tokens),
  `.hs-*` typography classes marked deprecated, README lists all 23 components + full type
  surface, toast API got a canonical reference, dead docs links fixed.
- **Packaging** (`DS-0077`): the root export gained a `"default": "./dist/index.js"` condition
  (after `svelte`), so non-Svelte-aware bundlers/tools can resolve `dssoca`; `publint` stays
  clean. `engines.node >= 24` declared.
- **svelte-check** (`DS-0076`): `pnpm check` is trustworthy again — the root `tsconfig.json`
  no longer overrides `module`/`moduleResolution` to `NodeNext` (inherits `bundler` from the
  generated SvelteKit config), fixing the false `$lib` alias errors, and `test/types.d.ts`
  augments vitest's `Assertion` with the `vitest-axe` matcher types (~55 false errors gone).

## [0.8.2] — components overview & landing field polish — 2026-06-09

Published library: a single `BottomNav` default-data fix; everything else is docs-site only.

### Fixed

- **`BottomNav`** (`DS-0065`): the default `services` item referenced an invalid icon name —
  `'flex'` → `'database'` — which was a type error in the shipped default items (lib + story + test).

### Changed

- **Components overview** (`/components`, docs): the category grids now use `minmax(0, 1fr)` tracks so
  every card is equal width — the `Topbar` preview no longer blows out its column past a third nor
  stretches vertically (it's pinned to the top of the stage at its real shell height). The page is a
  single full-width, left-aligned container (heading, lede, and grids share one edge, matching the
  Tokens page), and the `Image` preview shows a real photo capped to its 16∶9 frame instead of a flat
  gradient filling the card.
- **Landing field** (`DS-0064`, `DS-0065`, docs): each tile cycles independently via a per-tile
  `HubTile` (its own 0.5–2s timer) with a crossfade on value changes and a staggered fade+scale
  entrance; a full-screen radial scrim sits over the dimmed field (a hovered tile still pops); the
  `image` component is dropped from the field; and the field's sample data is fully typed.

## [0.8.1] — landing polish — 2026-06-09

Docs-site only (the published library is unchanged from `0.8.0`).

### Changed

- **Landing** (`DS-0063`): the `/` route is now a full-screen branded hero with **no docs
  shell** (top bar / sidebar hidden). The component "workstation" **fills the viewport** with a
  randomized, repeating pool (~5 tiles per row at 1920px), chrome components (sidebar / topbar /
  log-stream / bottom-nav) are **adapted to their cell**, the logo and `DSSOCA` sit **side by side**,
  the background is a `radial-gradient(circle, rgba(0,0,0,.83), rgba(0,0,0,.4))` behind the dimmed
  tiles (a hovered tile pops to full), the prop-cycle cadence is **0.5–2s**, the description carries a
  contrast `text-shadow`, and the field is **hidden on mobile**.

## [0.8.0] — docs experience, Storybook deploy & branding — 2026-06-09

### Added

- **Landing redesign** (`DS-0060`): the docs homepage is now a centred brand hero (inline mark +
  `DSSOCA` + description + two CTAs) over a full-viewport "workstation" — a tiled field of every
  component, dimmed, where each card lifts to full opacity on hover and continuously cycles its own
  props on independent random 1–4s timers (no layout shift; frozen under `prefers-reduced-motion`).
- **Components overview page** at `/components` (`DS-0062`): every component grouped by category in a
  three-per-line grid of linked, live-preview cards. The "Browse components" CTA points here.
- **Storybook deploys to Vercel** (`DS-0056`) as its own project, via a `VERCEL_DEPLOY_TARGET`
  env-var branch in the shared repo-root `vercel.json` (the docs build path is unchanged).
- Alphabetical ordering of the components in the docs sidebar (`DS-0061`).

### Changed

- **Branding** (`DS-0057`): removed the author's personal name from product/branding/source surfaces.
  The brand logo is renamed `passoca-logo.svg` → `dssoca-logo.svg`, and sample/default data uses a
  neutral `admin` instead of a first name — including the published **`Topbar` default `user`**
  (now `admin@hub.home`) and the `LogStream` demo line. Legal attribution (LICENSE / `author`) and
  the GitHub URLs are intentionally retained.
- **`Sidebar`** (`DS-0058`): the rail now fills its host container's height (`min-height: 100%`), so
  its border/background span the full screen/column instead of stopping at the last item.

### Fixed

- **`Button`** (`DS-0059`): a disabled button no longer brightens or shows the brand glow on hover —
  every hover affordance is gated behind `:not(:disabled)`.

## [Unreleased — earlier]

### Added

- **Documentation site** (`DS-0010`): a SvelteKit + mdsvex docs app under `documentation/` that
  dogfoods dssoca for its own chrome, with an Introduction, Installation, Theming & config, a live
  Tokens gallery rendered from the real `--ss-*` variables, and a page per component that embeds the
  live Storybook story inline. Local-only (run with `pnpm docs:dev`); not shipped in the npm tarball.
- `CHANGELOG.md`, `CONTRIBUTING.md`, and README status badges.

### Removed

- The hub-dashboard showcase route (`src/routes/+page.svelte`) — the documentation site and
  Storybook are now the live previews.

## [0.4.x] — accessibility — 2026-06-07

### Added

- **WCAG 2.2 AA accessibility pass** (`DS-0013`): keyboard support, live regions for toasts,
  reduced-motion handling, and contrast-corrected `--ss-fg-faint` tokens. A11y is covered by
  `vitest-axe` (unit) and `@storybook/addon-a11y` (Storybook).

## [0.4.0] — size system & config manifest — 2026-06-07

### Changed

- **BREAKING** (`DS-0012`): the **size** axis replaces the former **density** axis. The attribute is
  now `data-size-variant` with values `sm` · `md` · `lg` (was `data-density` / `comfy` · `compact`);
  the config field `density` is now `sizeVariant`. Every size-sensitive value is a token so one flip
  rescales the whole chrome.

### Added

- `dssoca.config.ts` manifest (`DS-0011`), exported as `dssocaConfig` — the single source of truth
  for the axes, their values, and defaults; `config.ts` derives its types and defaults from it.

## [0.3.0] — styling pipeline — 2026-06-06

### Changed

- **BREAKING** (`DS-0009`): component styles are now **scoped** inside each component's
  `<style lang="scss">`; the global `theme.css` carries only tokens, base/element styles, and
  app-shell layout.

### Added

- Sass styling pipeline (`DS-0008`): the global stylesheet is authored as `@use` partials in
  `src/styles/` and compiled to `dist/theme.css` by a Dart Sass CLI step in `prepack`.
- Storybook component explorer (`DS-0007`): a story page per component with a theme + size toolbar.

## [0.2.0] — 2026-06-06

### Changed

- **BREAKING**: renamed the CSS custom-property prefix from `--hs-*` to `--ss-*` and the
  component/layout class prefix from `hub-` to `ss-` (`DS-0005`).

## [0.1.0] — 2026-06-06

### Added

- Initial release: a themeable, token-driven Svelte 5 design system (`DS-0001`), the reusable
  component set (`DS-0002`), toast notifications (`DS-0003`), and empty/error-state affordances
  (`DS-0004`).

[Unreleased]: https://github.com/httpassoca/dssoca/compare/v0.23.0...HEAD
[0.23.0]: https://github.com/httpassoca/dssoca/compare/v0.22.0...v0.23.0
[0.22.0]: https://github.com/httpassoca/dssoca/compare/v0.21.0...v0.22.0
[0.21.0]: https://github.com/httpassoca/dssoca/compare/v0.20.0...v0.21.0
[0.20.0]: https://github.com/httpassoca/dssoca/compare/v0.19.0...v0.20.0
[0.19.0]: https://github.com/httpassoca/dssoca/compare/v0.18.0...v0.19.0
[0.18.0]: https://github.com/httpassoca/dssoca/compare/v0.17.0...v0.18.0
[0.9.0]: https://github.com/httpassoca/dssoca/compare/v0.8.2...v0.9.0
[0.2.0]: https://github.com/httpassoca/dssoca/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/httpassoca/dssoca/releases/tag/v0.1.0
