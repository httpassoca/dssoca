# dssoca — Claude / agent context

Standalone **Svelte 5 design system**, published to npm as [`dssoca`](https://www.npmjs.com/package/dssoca).
Extracted from the `hubssoca` homelab monorepo (was `@homelab/ui`). Read this before working.

## What it is

A token-driven component library. One `theme.css` + ~13 components. Configured along **two
orthogonal axes**:

| Axis      | Attribute           | Values             | Default |
| --------- | ------------------- | ------------------ | ------- |
| **Color** | `data-theme`        | `dark` · `light`   | `dark`  |
| **Size**  | `data-size-variant` | `sm` · `md` · `lg` | `md`    |

Each component styles itself in a scoped `<style lang="scss">` block and consumes the global
`--ss-*` tokens; flip an axis on any ancestor (usually `<html>`) and everything below
recolors/rescales (custom properties cascade through Svelte's scoped boundary). `theme.css`
carries only tokens, base styles, and app-shell/layout — not per-component rules (since `0.3.0`;
see agile `DS-0009`). Full rationale: `DESIGN.md`. Token table: `docs/tokens.md`. Theme API:
`docs/themes.md`.

**Color architecture (0.12.0, agile `DS-0125`)**: a monochromatic 16-slot terminal palette.
`_tokens.scss` has a GENERATED root layer (19 slots per theme — the 16 ANSI colors + `bg`/`fg` +
`--ss-accent` — in OKLCH; regenerate via `pnpm gen:palette`, recipe in `scripts/lib/palette.mjs`,
drift-guarded by tests — **never edit the marked region by hand**) and a hand-maintained semantic
layer where every other color token derives from the slots via `var()`/`color-mix()`. Custom
palettes: `applyDesignConfig({ palette })` or `paletteToCss()`; interactive generator = the docs
app's `/theme-builder` page. No raw color literals in components — slot-based `color-mix()` washes
instead of the removed `--ss-*-rgb` triplets.

## Stack

- **SvelteKit + `@sveltejs/package`** (`svelte-package`) builds `src/lib/` → `dist/`. `publint` validates.
- **Sass** (`vitePreprocess`): component `<style lang="scss">` compiles via svelte-package; the global
  stylesheet is authored as `@use` partials in `src/styles/` and compiled to `dist/theme.css` by a
  Dart Sass CLI step in `prepack` (see agile `DS-0008`).
- **Vitest + `@testing-library/svelte`** (jsdom) for tests.
- **pnpm only** — never npm/npx. Node 24. ESM (`"type": "module"`).
- Peer dependency: `svelte@^5` (runes).

## Layout

```
src/lib/
  components/      one .svelte per component
  index.ts         barrel export (components + config + toast)
  dssoca.config.ts manifest (exported as `dssocaConfig`): axes/values/defaults — config source of truth
  config.ts        applyDesignConfig / designAttributes / getDesignConfig (derives types+defaults from the manifest)
  core/            behaviour layer shared by the components and vanilla.js (DS-0197): pure,
                   framework-free, DOM-free. `behaviors/` = reusable pieces (roving focus, …),
                   `<component>.ts` = one core per interactive component (menu, modal, toast, …)
  toast.svelte.ts  reactive toast store + imperative `toast` API (types + timer in core/toast.ts)
  icons.ts         BUILTIN_PATHS + registerIcon (shared by Icon.svelte and vanilla.js)
  spinner-frames.ts SPINNER_VARIANTS (shared by Spinner.svelte and the vanilla CSS generator)
  vanilla/         dssoca/vanilla.js — framework-free behaviours for plain HTML (no runes, no
                   Svelte imports, relative .js imports only; DS-0148)
scripts/
  build-vanilla.mjs + lib/vanilla-css.mjs  generate dist/vanilla.css in prepack from the
                   components' compiled <style> blocks (ROOT_CLASSES manifest lives there)
src/styles/        Sass source (@use partials) → compiled to dist/theme.css; not published
  theme.scss       entry; _tokens / _base / _layout / _components partials
                   (the --ss-* / .ss-* prefix lives here — token + base-style source of truth)
src/routes/        showcase/preview app (dev only, not published)
inspirations/      Inspirations site (DS-0150): example websites in plain HTML on the vanilla
                   path — index.html gallery, <slug>/index.html (+ site.css, site.js), assets/axes.js.
                   manifest.json is the ONE source of the gallery cards (DS-0158): the build
                   renders them into index.html's `<!-- inspirations:cards -->` marker, and the
                   docs site's /inspirations page imports the same file.
                   Built by scripts/build-inspirations.mjs → inspirations-dist/ (gitignored),
                   deployed to GitHub Pages by .github/workflows/pages.yml. Not published to npm.
test/              Vitest suite (unit/ + harness/) + setup.ts
docs/              themes.md, tokens.md
agile/             work tracker (board = index.html). Slug: DS
```

Published surface (`exports`): `dssoca` (components + config), `dssoca/theme.css`,
`dssoca/tokens.css`, and the plain-HTML path `dssoca/vanilla.css` + `dssoca/vanilla.js`
(DS-0148). Only `dist/` ships (`files` field); `src/`, `test/`, `docs/` do not.

## House rules — non-negotiable

- **Zero border-radius.** Every radius token is `0`. Never override.
- **Prefix is `ss-`, reserved for identity**: CSS custom properties are `--ss-*`; the `.ss-*`
  class prefix is for **component-identity** roots (`.ss-btn`, `.ss-panel`, …) and global
  app-layout classes only. Generic internal elements use plain, unprefixed scoped names
  (`.head`, `.title`, `.dot`). No new `--hs-`/`hub-` (those were renamed; see agile `DS-0005`).
- **Styling is scoped**: component CSS lives in that component's `<style lang="scss">`. Only
  tokens, base/element styles, and app-shell/layout belong in `src/styles/` (global `theme.css`).
- **New chrome reads size tokens** (`--ss-*`), not hardcoded px, or it won't rescale.
- **`vanilla.css` is generated — never hand-edit it.** `scripts/build-vanilla.mjs` derives it from
  the components' `<style>` blocks in `prepack`; the markup contract for plain HTML is the exact
  DOM a component renders. `@keyframes` names must be `ss-`-prefixed (the generator throws
  otherwise). A behaviour that must work in plain HTML goes in `src/lib/vanilla/` (no runes, no
  Svelte imports, relative `.js` specifiers — guarded by `vanilla-purity.test.ts`).
- **Inspirations pages are plain HTML on the vanilla contract.** A page under `inspirations/`
  loads `../vendor/theme.css` → `../vendor/vanilla.css` → `../vendor/vanilla/index.js` (+
  `../assets/axes.js`), uses only component markup and `ss-*` classes that exist in the
  generated CSS, keeps its own `site.css` to layout (tokens only, no colour literals, no
  radius), is self-contained (no external assets) and passes axe — all pinned by
  `test/unit/inspirations.test.ts`; the gallery must link every `<slug>/` folder. Thumbnails
  are generated in the Pages workflow, never committed. Adding a site = a new folder + an
  entry in `inspirations/manifest.json` (the gallery cards and the docs' `/inspirations` page
  both render from it — never hand-write a card).
- **Behaviour lives in `src/lib/core/`** (agile `DS-0197`). What a key, a press or an outside
  press does is decided once, in `core/<component>.ts`: pure functions that take a small state
  object and return an action (plus the part attributes that reflect state, as strings). The
  `.svelte` file holds the state in `$state`, spreads the attributes and applies the action; the
  `vanilla/*.ts` file reads the state from the DOM, calls the same functions and writes the
  result back. Never decide what a key does in a component or a vanilla module, and never touch
  the DOM, Svelte or runes inside `core/` (guarded by `core-purity.test.ts` and the key-handling
  guard in `checklist-guards.test.ts`). Reusable logic goes in
  `core/behaviors/`. A change the component makes itself reports why through a `details.reason`
  on its callback and on the matching `ss:*` event. `core/` is internal: only types are
  re-exported from `index.ts`. Reference pair: `core/menu.ts` + `Menu.svelte` + `vanilla/menu.ts`.
- **Tests are a RULE**: run `pnpm test` and add/extend tests for any change before calling it done.
  A11y is covered by `vitest-axe` (unit) + `@storybook/addon-a11y` (Storybook); target WCAG 2.2 AA.
  axe alone is not enough — follow _Accessibility & quality rules_ below.
- **Docs are a RULE**: every user-facing change ships its docs. Update the component page in
  `documentation/src/lib/docs.config.ts` (`COMPONENTS` — `props`/`usage`/`description`/`notes`) for
  any API change, and `docs/tokens.md` (+ `docs/themes.md` when colors/theming change) for any token
  add/rename/value change. Keep `pnpm docs:test` green. Content = _what exists today_ — no
  speculative APIs.
- **Unslop is a RULE** (agile `DS-0209`): every implementation that renders something (a component,
  a token or theme change, a docs page, an inspirations site, the showcase, Storybook stories, the
  agile board) gets an unslop pass before it is called done. Invoke the `unslop` skill on the
  surfaces you touched and run all four layers: the slop checklist, the critique, the technical
  audit, and impeccable's detector (`pnpm dlx impeccable detect --json <target>`, never `npx`; also
  against the served URL at desktop and `--viewport 390x844` when it can render). In this repo:
  - **Polish mode, always.** The direction comes from `DESIGN.md` (signal green on near-black,
    mono, zero radius, the terminal palette). Don't stop to confirm a direction, don't invent a
    new one, and don't write `PRODUCT.md`/`DESIGN.md` from the skill; propose `DESIGN.md` rule
    changes in the PR instead.
  - Fix every P0/P1; fix P2/P3 when safe and in scope; anything skipped goes in the PR with its
    reason, or becomes an agile item when it needs a decision.
  - Deliberate exceptions stay: uppercase tracked micro-labels, the 11px `--ss-ui-xs` floor,
    the primary hover glow, and the brand fonts. Name them as exceptions; don't "fix" them.
  - Never cap running text with `max-width: …ch` / `max-inline-size: …ch` (pinned by
    `documentation/test/branding.test.ts`).
  - Put the scores (heuristics /40, audit /20) and the detector count before → after in the PR
    description. The repo's own rules (tests, docs, vanilla mirror, a11y rules below) still apply
    on top of what unslop changes.
- **Agile is a RULE**: update `agile/` items on any change (move status, add stories/tasks, bump
  `updated`), then `node build.mjs` in `agile/` to rebuild the board.

## Accessibility & quality rules — apply to every component change

These came out of the Front-End Checklist audit of all components (GitHub #139, agile `DS-0161`).
Check a new or changed component against them **before** calling it done. The mechanical ones are
enforced by `test/unit/checklist-guards.test.ts`; the rest need judgement and a browser.

**Focus**

- Never replace the base focus ring (`outline: 2px solid var(--ss-primary); outline-offset: 2px`,
  `_base.scss`) with something weaker. `--ss-primary-soft` is a 12–18% wash (~1.2–1.5:1) and is
  **never** a focus indicator. If the element clips, use `outline-offset: -2px` or a solid inset
  `box-shadow` in `--ss-primary`. An indicator needs ≥3:1 against what is behind it.
- Never let focus fall to `<body>`: when an action removes or disables the focused element (remove
  buttons, dismissable toasts, steppers at a bound), move focus to a sensible neighbour, or use
  `aria-disabled` + a no-op instead of native `disabled`.
- Hidden means hidden: collapsed/closed content must leave the tab order **and** the a11y tree
  (`inert` + `visibility: hidden`, or real `hidden`). Clipping with `overflow` is not hiding.
- Modal surfaces lock page scroll with `lockScroll()`/`unlockScroll()` (`vanilla/modal.ts`,
  reference-counted) and need a visible close control on touch (no Esc key there).

**Names, roles, states**

- A role is a promise: `role="button"`/`tabindex="0"` only on things that do something when
  activated. Data marks are `role="img"` (or `gridcell`), not buttons.
- Never nest interactive content inside a button/link. A fully clickable card uses the stretched
  overlay pattern (`<a|button class="overlay">` as a sibling; see `Card.svelte`, `ServiceCard.svelte`).
- `aria-describedby`/`aria-labelledby` go on the element that takes focus, not a wrapper. Don't put
  `aria-labelledby` on a role-less `<div>`. IDs come from `$props.id()` so two instances never collide.
- `aria-label` replaces content. Prefer `aria-labelledby` on visible text (so speech-input users can
  say what they see), and never let a label hide information (counts, status, host…).
- Don't announce the same thing twice (label + tooltip, value text + `aria-label`, hint in both name
  and description): mark the visual duplicate `aria-hidden`.
- Never encode meaning in colour alone: status gets a (visually hidden) word, chart series get a
  dash pattern/shape or direct label, inline links get a resting underline.

**Live regions**

- A live region must be in the DOM **before** its content changes, and should carry enough context
  to make sense alone ("label value", not a bare number). Don't nest live regions.
- Liveness is opt-in for anything that can appear many times on a page (tiles, cards).

**Keyboard**

- Composite widgets are ONE tab stop with roving tabindex; a missing/invalid "active" item must
  still leave one item at `tabindex="0"`. Charts use `chartNavStep` (`src/lib/core/chart-nav.ts`).
- Tooltips/popovers: dismissable with Escape from anywhere, hoverable, persistent (WCAG 1.4.13).
- Arrow keys follow reading direction: read `getComputedStyle(el).direction` at keydown and swap
  Left/Right under `rtl` (not for SVG charts, which don't mirror).

**Layout, colour, motion**

- Logical properties only for margin/padding/border/text-align/insets (`margin-inline-start`,
  `inset-inline-end`, `text-align: start`). Physical `left/right` is fine only for
  direction-independent geometry (`left: 50%` centring, full-bleed `left: 0; right: 0`).
- Touch targets ≥24×24 CSS px (`min-inline-size`/`min-block-size: var(--ss-s-6)`), growing the hit
  area, not the glyph.
- Text contrast ≥4.5:1 **against the surface it actually sits on** — `--ss-fg-faint` is AA-tuned
  for `--ss-bg` only, not `--ss-code-bg` or tinted fills. Never use `opacity` to mute an active
  control's text; use a colour token. Text over a variable-strength fill needs a halo or a
  per-strength colour.
- CSS transitions use `--ss-dur-*` (zeroed under reduced motion). JS animations (`animate:flip`,
  `Tween`, rAF) must check `prefersReducedMotion` from `svelte/motion` themselves.

**Safety & defaults**

- `{@html}` only with developer-authored markup, sanitised and documented as trusted-only.
- `target="_blank"` always gets `rel="noopener noreferrer"` (merged with any caller `rel`) and a
  new-tab hint.
- No made-up default data (a fake sparkline is announced as a real trend). Empty defaults.

**Process**

- jsdom can't see focus visibility, contrast, hover or RTL layout. For any interactive or visual
  change run the browser pass (`.claude/skills/verify`), in both themes and under `dir="rtl"`.
- A markup or attribute change is a vanilla-contract change: mirror it in `src/lib/vanilla/` and in
  the `inspirations/` pages that hand-write that component.
- To audit: the `frontend-checklist-global` skill (Front-End Checklist plugin); rule text lives at
  <https://frontendchecklist.io/rules>.

## Commands

```sh
pnpm install            # deps (postinstall runs svelte-kit sync)
pnpm dev                # showcase app: live theme + size toggles
pnpm test               # Vitest suite (run once)
pnpm test:watch         # Vitest watch
pnpm test:coverage      # Vitest + v8 coverage report (coverage/)
pnpm lint               # ESLint (flat config, svelte + ts; severity baseline in eslint.config.js)
pnpm format             # Prettier --write (no-semi, single quotes, 2-space, 100 cols)
pnpm format:check       # Prettier --check (CI gate)
pnpm check              # svelte-check (type-checks src + test under the SvelteKit tsconfig)
pnpm pack               # build dist/ via prepack (sync → svelte-package → build:css → build:vanilla → publint), make tarball
pnpm build:css          # compile src/styles/theme.scss → dist/theme.css (Dart Sass)
pnpm build:vanilla      # generate dist/vanilla.css from dist/components/*.svelte (run after svelte-package)
pnpm build:inspirations # assemble inspirations/ + vendored dist files → inspirations-dist/ (needs dist/)
pnpm inspirations:dev   # build + serve inspirations-dist/ on http://127.0.0.1:4380/
pnpm inspirations:shots # capture gallery thumbnails with the Playwright CLI (pnpm dlx; CI does this)
pnpm storybook          # Storybook dev server (port 6006): component pages + axis toolbar
pnpm build-storybook    # static Storybook build → storybook-static/ (gitignored)
pnpm release            # release helper: validates bump/branch, drafts changelog stub, prints git-flow steps
pnpm gen:palette        # regenerate the root-slot palette region of _tokens.scss (--print previews + contrast report)
```

Storybook config lives in `.storybook/` (`main.ts`, `preview.ts`); stories live in `src/stories/`
(**never** `src/lib/` — `svelte-package` would publish them). Stories use Svelte CSF
(`*.stories.svelte`); the preview exposes both design axes as toolbar globals applied to `<html>`.
CI builds it (`pnpm build-storybook`) so a broken story can't merge. **Deploys to Vercel** as its own project alongside the docs site — the repo-root
`vercel.json` branches its `buildCommand` on a `VERCEL_DEPLOY_TARGET=storybook` env var (agile
`DS-0056`); see `documentation/CLAUDE.md` → _Storybook deployment_ for the dashboard setup and the
`VITE_STORYBOOK_URL` docs-embed wiring.

Note: the old "known `$lib` alias error" in `pnpm check` is **fixed** (DS-0076) — the root
`tsconfig.json` no longer overrides `module`/`moduleResolution` to `NodeNext` (it inherits
`bundler` from `.svelte-kit/tsconfig.json`), and `test/types.d.ts` makes the `vitest-axe`
matcher types visible. `pnpm check` is clean (0 errors)
and CI enforces it as a blocking step.

## Adding / changing a component

1. If it is interactive, write `src/lib/core/foo.ts` first (see _Behaviour lives in `core/`_) with
   a `test/unit/core-foo.test.ts`. Then add `src/lib/components/Foo.svelte` — style it in a scoped `<style lang="scss">` using `--ss-*`
   tokens; `.ss-foo` for the root identity, plain unprefixed names for internals. Don't add
   component rules to global `theme.css`.
2. Export it from `src/lib/index.ts`, and register its root class in `ROOT_CLASSES`
   (`scripts/lib/vanilla-css.mjs`) — the drift test fails otherwise.
3. Add a Vitest test under `test/unit/` (mirror an existing one; harness in `test/harness/` if needed).
   Walk the _Accessibility & quality rules_ above and pin each one that applies with a test.
4. Run the unslop pass on it (see _Unslop is a RULE_): its stories in both themes, at 390px and
   under `dir="rtl"`, plus the detector. Then `pnpm test` green; `pnpm pack` clean (publint).
5. Update the docs: the component's entry in `documentation/src/lib/component-docs/` (props/usage/
   description/notes **and an `htmlExample`** — the docs build server-renders it into the page's
   HTML section) and `docs/tokens.md` / `docs/themes.md` for any new/changed tokens; keep
   `pnpm docs:test` green.
6. Update `agile/` + rebuild board.

## Git flow — ALL changes follow this

Branching model: **git-flow**.

- `main` — released code only; every commit is a published/taggable state.
- `develop` — integration branch; day-to-day work merges here.
- `feature/<slug>` — branch off `develop`, PR back into `develop`.
- `release/<x.y.z>` — branch off `develop` to stabilize a release, merge into `main` (tagged) **and** back into `develop`.
- `hotfix/<x.y.z>` — branch off `main` for urgent fixes, merge into `main` (tagged) **and** `develop`.

Rules:

- **No direct pushes to `main` or `develop`** — both are protected; merge only via PR with green CI.
- CI (`.github/workflows/ci.yml`) runs on every PR and on pushes to `main`/`develop`, as a single
  `test` job (the required branch-protection check): `pnpm lint` → `pnpm format:check` → `pnpm check` → `pnpm test:coverage` (coverage artifact) → `pnpm docs:test` → `pnpm pack` (release
  dry-run incl. publint) → `pnpm build-storybook`. Node 24 + pnpm pinned via
  `packageManager`/corepack; concurrency cancels superseded runs. A PR cannot merge until the `test` check passes.
- Conventional Commits for messages (`feat:`, `fix:`, `refactor:`, `chore:`, `docs:`…). End commit
  messages with the co-author trailer: `Co-Authored-By: Claude <noreply@anthropic.com>`.

## Releasing

1. From `develop`: bump `version` in `package.json` (semver; until `1.0.0` minors may break),
   branch `release/<x.y.z>`.
2. Run `pnpm release` — it validates the bump against the last tag and the branch name, and
   drafts a CHANGELOG stub from conventional commits (`--write` splices the release in, keeping
   pending `## [Unreleased]` notes on top and updating the compare links; polish it by hand).
   **`CHANGELOG.md` is also the docs site's changelog** (agile `DS-0196`): `/changelog` renders
   it, and each component page shows the bullets that name that component in backticks. So name
   the component (``- **`Switch`**: …``) — a commit scoped `fix(switch): …` is drafted that way
   for you — and there is nothing else to update.
3. PR `release/<x.y.z>` into `main`; merge when green (CI's `pnpm pack` is the release dry-run);
   tag `vX.Y.Z` + GitHub release.
4. Publishing is **automated via npm Trusted Publishing** (agile `DS-0143`): creating the GitHub
   release triggers `.github/workflows/release.yml`, which OIDC-authenticates to npm (no token,
   no OTP) and runs `pnpm publish --access public --provenance --no-git-checks` (`prepack`
   rebuilds `dist/`; a guard step asserts the tag matches `package.json`). The npm
   trusted-publisher config (package settings) is pinned to repo `httpassoca/dssoca`, workflow
   `release.yml`, environment `release` — renaming any of those must update both sides. Escape
   hatch for an already-tagged version:
   `gh workflow run release.yml --ref <branch> -f tag=vX.Y.Z`. Manual fallback still works:
   `pnpm publish --access public --provenance --otp <code>`.
5. Merge `main` back into `develop` (git-flow back-merge).
