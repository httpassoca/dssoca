<script module lang="ts">
  /**
   * One tab in the Topbar strip (DS-0080). The shorthand `string` form is
   * equivalent to `{ id: s, label: s }`.
   */
  export interface TopbarTab {
    /** Stable id — matched against `active` and passed to `onTab`. */
    id: string
    /** Visible label; defaults to `id` (decouple for localized labels). */
    label?: string
    /** Optional URL — when set the tab renders as a real `<a href>`. */
    href?: string
  }

  /** Services status summary shown in the right-side dot segment. */
  export interface TopbarServices {
    up: number
    total: number
  }
</script>

<script lang="ts">
  import type { Snippet } from 'svelte'
  import { resolveComponentSize, type Size } from '../config.js'
  import {
    ariaKeyshortcuts,
    detectPlatform,
    shortcuts,
    type ShortcutPlatform,
  } from '../shortcuts.svelte.js'
  import { topbarRovingIndex, topbarTabKey, topbarTabs, topbarTabTabindex } from '../core/topbar.js'
  import Kbd from './Kbd.svelte'
  import Icon from './Icon.svelte'

  interface Stat {
    key: string
    value: string
    title?: string
  }

  interface Props {
    active?: string
    user?: string
    /** Tab strip: plain strings (id = label) or `{ id, label?, href? }` objects. */
    tabs?: Array<string | TopbarTab>
    /** Fired with the tab id when a tab is activated (also for `href` tabs). */
    onTab?: (tab: string) => void
    /** Fired when the command menu is opened (chip click or mod+K — Cmd+K on
     *  Apple platforms, Ctrl+K elsewhere). Registered through the shortcut
     *  registry as `ss:topbar-command` (DS-0139), so it lists in ShortcutsHelp
     *  and obeys `setEnabled`/`remap`. The ⌘K chip and the shortcut only
     *  exist when this handler is provided. */
    onCommand?: () => void
    /** Fired when the user chip is activated (when no `userMenu` snippet given). */
    onUser?: () => void
    /** Custom user/avatar control rendered on the right; overrides the default user button. */
    userMenu?: Snippet
    /** Custom brand mark + name; defaults to the built-in logo. */
    brand?: Snippet
    /** Right-aligned stat segments; defaults to the built-in homelab stats. Pass `[]` to remove. */
    stats?: Stat[]
    /** Services status segment: `true` keeps the built-in 6/7 demo summary,
     *  `{ up, total }` renders real numbers, `false` removes the segment. */
    services?: boolean | TopbarServices
    /** Live clock segment; `false` removes it (and skips the interval). */
    clock?: boolean
    /** Anchor the skip link jumps to. */
    skipTarget?: string
    /** When true, the header sticks to the top of the viewport. */
    sticky?: boolean
    /** Accessible name for the tab-strip `<nav>` landmark (DS-0078). */
    ariaLabel?: string
    /** Token size (sm|md|lg); inherits the global size when unset. */
    size?: Size
  }

  const DEFAULT_STATS: Stat[] = [
    { key: 'cpu', value: '62%', title: 'cpu' },
    { key: 'mem', value: '3.8G', title: 'memory' },
    { key: 'net', value: '↓1.2 ↑0.3', title: 'network' },
  ]

  const DEFAULT_SERVICES: TopbarServices = { up: 6, total: 7 }

  let {
    active = 'overview',
    user = 'admin@hub.home',
    tabs = ['overview', 'services', 'logs', 'shell'],
    onTab,
    onCommand,
    onUser,
    userMenu,
    brand,
    stats = DEFAULT_STATS,
    services = true,
    clock = true,
    skipTarget = '#main',
    sticky = true,
    ariaLabel = 'Primary',
    size,
  }: Props = $props()

  // Platform detection mirrors Kbd's hydration posture (DS-0139): 'other' on
  // the server and the first client render, corrected in an effect so server
  // and client first paints agree.
  let platform = $state<ShortcutPlatform>('other')
  $effect(() => {
    // not a writable $derived: detection must NOT run during hydration render
    if (platform === 'other') platform = detectPlatform()
  })

  // Behaviour lives in `core/topbar.ts`: the normalized tab list, the roving tab stop and
  // what a key on a tab does are decided there.

  // DS-0080: normalize both tab shapes to one internal form. `string` tabs
  // keep id === label; object tabs default `label` to `id`.
  const items = $derived(topbarTabs(tabs))

  // DS-0182: the roving tab stop is the active tab; when `active` matches no
  // tab, fall back to the first button tab so the strip stays reachable by Tab.
  const rovingIdx = $derived(topbarRovingIndex(items, active))

  // DS-0081: resolve the services prop to data-or-nothing.
  const svc = $derived(services === true ? DEFAULT_SERVICES : services === false ? null : services)

  function pad(n: number) {
    return String(n).padStart(2, '0')
  }
  function nowStr() {
    const d = new Date()
    return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  }

  let time = $state(nowStr())

  $effect(() => {
    const t = clock
      ? setInterval(() => {
          time = nowStr()
        }, 1000)
      : undefined
    // DS-0139: the shortcut goes through the registry (id `ss:topbar-command`)
    // instead of a hand-rolled window listener — discoverable in ShortcutsHelp,
    // disable/remap-able (WCAG 2.1.4), deterministic on collision. Only claim
    // mod+k when a command handler exists (DS-0081) — otherwise leave the
    // browser's default alone. `add()` is SSR-safe (no-op without `window`).
    const dispose = onCommand
      ? shortcuts.add({
          id: 'ss:topbar-command',
          label: 'Open command menu',
          keys: 'mod+k',
          allowInInputs: true, // chorded — safe while typing, like Slack/GitHub
          onPress: () => onCommand?.(),
        })
      : undefined
    return () => {
      if (t) clearInterval(t)
      dispose?.()
    }
  })

  const [h, m, s] = $derived(time.split(':'))

  // Roving tabindex: arrow keys move focus across the tab strip (wrapping),
  // Home/End jump to the ends. Button tabs keep the active tab as the single
  // tab stop; link tabs stay in the natural tab order so they remain
  // keyboard-reachable without JS (SSR, DS-0080).
  let tabEls: (HTMLAnchorElement | HTMLButtonElement)[] = $state([])
  function onTabKeydown(e: KeyboardEvent, i: number) {
    // The direction inherits from any ancestor `dir`; read it at keydown time.
    const rtl = getComputedStyle(e.currentTarget as Element).direction === 'rtl'
    const result = topbarTabKey(e.key, i, items.length, rtl)
    if (!result) return
    if (result.preventDefault) e.preventDefault()
    if (result.action) tabEls[result.action.index]?.focus()
  }
</script>

<header class="ss-topbar" class:sticky data-size-variant={resolveComponentSize('Topbar', size)}>
  <a class="skip" href={skipTarget}>Skip to content</a>

  <div class="seg logo">
    {#if brand}
      {@render brand()}
    {:else}
      <svg
        class="mark"
        viewBox="0 0 103 89"
        fill="var(--ss-primary)"
        width="14"
        height="14"
        aria-hidden="true"
      >
        <path
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M51.5 0L0 89H103L51.5 0ZM23.8643 80.151H87.6468L71.6884 52.5724L23.8643 80.151ZM65.5911 42.0354L60.7383 33.649L46.1956 42.0354H65.5911ZM56.14 25.7024L51.5 17.6837L42.2125 33.7339L56.14 25.7024ZM32.0977 51.2138L20.2949 71.6111L55.6656 51.2138H32.0977Z"
        />
      </svg>
      <span class="nm">hubssoca</span>
    {/if}
  </div>

  <nav class="ws" aria-label={ariaLabel}>
    {#each items as tab, i (tab.id)}
      {@const current = tab.id === active}
      {#if tab.href}
        <a
          bind:this={tabEls[i]}
          class="tab {current ? 'active' : ''}"
          href={tab.href}
          aria-current={current ? 'page' : undefined}
          onclick={() => onTab?.(tab.id)}
          onkeydown={(e) => onTabKeydown(e, i)}
        >
          <span class="n" aria-hidden="true">{i + 1}</span>{tab.label}
        </a>
      {:else}
        <button
          bind:this={tabEls[i]}
          type="button"
          class="tab {current ? 'active' : ''}"
          aria-current={current ? 'page' : undefined}
          tabindex={topbarTabTabindex(tab, i, rovingIdx)}
          onclick={() => onTab?.(tab.id)}
          onkeydown={(e) => onTabKeydown(e, i)}
        >
          <span class="n" aria-hidden="true">{i + 1}</span>{tab.label}
        </button>
      {/if}
    {/each}
  </nav>

  <div class="grow"></div>

  {#if svc}
    <div class="seg right" title="services">
      <span class="dot" aria-hidden="true"></span>
      <span class="stat"><span class="v">{svc.up}</span><span class="k">/{svc.total} up</span></span
      >
    </div>
  {/if}

  {#each stats as st (st.key)}
    <div class="seg right stat collapsible" title={st.title ?? st.key}>
      <span class="k">{st.key}</span><span class="v">{st.value}</span>
    </div>
  {/each}

  {#if onCommand}
    <button
      class="seg right click cmd"
      aria-keyshortcuts={ariaKeyshortcuts('mod+k', platform)}
      aria-label="Open command menu"
      onclick={() => onCommand?.()}
    >
      <span class="kbd" aria-hidden="true"><Kbd keys="mod+k" {platform} {size} /></span>
      <!-- DS-0157: the chip hides on keyboard-less devices; a search glyph keeps the tap target visible. -->
      <span class="touch" aria-hidden="true"><Icon name="search" px={14} /></span>
    </button>
  {/if}

  {#if userMenu}
    <div class="seg right user-slot">{@render userMenu()}</div>
  {:else}
    <button class="seg right click user-btn" onclick={() => onUser?.()}>{user}</button>
  {/if}

  {#if clock}
    <div class="seg right clock">
      <span>{h}</span><span class="sep">:</span><span>{m}</span><span class="sep">:</span><span
        >{s}</span
      >
    </div>
  {/if}
</header>

<style lang="scss">
  // DS-0082 — documented responsive breakpoints. Media queries cannot read
  // CSS custom properties, so these are Sass constants; they are part of the
  // Topbar's documented API (see the Topbar docs page).
  $bp-stats-collapse: 720px; // optional stat segments hide below this
  $bp-tabs-collapse: 520px; // tab strip hides below this (pair with BottomNav)

  .ss-topbar {
    grid-column: 1 / -1;
    display: flex;
    align-items: stretch;
    background: var(--ss-bg);
    border-bottom: 1px solid var(--ss-line);
    font-family: var(--ss-font-mono);
    font-size: var(--ss-ui-md);
    color: var(--ss-fg-muted);
    user-select: none;
    position: relative;
    top: 0;
    z-index: 10;

    &.sticky {
      position: sticky;
    }

    // Skip link: visually hidden until focused, then it overlays the bar.
    .skip {
      position: absolute;
      inset-inline-start: var(--ss-s-1);
      inset-block-start: var(--ss-s-1);
      z-index: 20;
      padding: var(--ss-chip-py) var(--ss-badge-px);
      background: var(--ss-primary);
      color: var(--ss-fg-on-primary);
      font: 500 var(--ss-ui-md) var(--ss-font-mono);
      text-decoration: none;
      transform: translateY(-200%);
      transition: transform var(--ss-dur-fast) var(--ss-ease);
      &:focus-visible,
      &:focus {
        transform: translateY(0);
      }
    }

    .seg {
      // DS-0068: existing spacing tokens instead of hardcoded px (8px = --ss-s-2).
      display: flex;
      align-items: center;
      gap: var(--ss-s-2);
      padding: 0 var(--ss-panel-head-px);
      border-inline-end: 1px solid var(--ss-line);
      cursor: default;
      flex: none;

      &.right {
        border-inline-end: none;
        border-inline-start: 1px solid var(--ss-line);
      }
      &.click {
        cursor: pointer;
      }
      &.click:hover {
        background: var(--ss-hover);
        color: var(--ss-fg);
      }
    }
    // Right-side controls authored as <button> reset their chrome.
    button.seg {
      background: transparent;
      border-block: 0;
      border-inline-end: 0;
      color: inherit;
      font: inherit;
      min-height: var(--ss-s-6); // ≥24px hit target at every size
    }
    button.seg.right {
      border-inline-start: 1px solid var(--ss-line);
    }
    // The user control is the one right-hand segment that may shrink, so a long user
    // label (or a wide `userMenu`) gives way on a narrow screen instead of pushing the
    // bar past the viewport. The built-in button clips its label; a `userMenu` slot is
    // not clipped (its panel would be), it only stops reserving its full width.
    .user-btn,
    .user-slot {
      flex: 0 1 auto;
      min-width: 0;
    }
    .user-btn {
      overflow: hidden;
      white-space: nowrap;
    }

    .logo {
      color: var(--ss-fg);
      .mark {
        display: block;
      }
      .nm {
        font-family: var(--ss-font-display);
        font-size: var(--ss-ui-lg);
        letter-spacing: 0.02em;
        line-height: 1;
      }
    }
    .ws {
      display: flex;
      align-items: stretch;
      // DS-0082: the strip shrinks (min-width: 0) and scrolls horizontally
      // instead of pushing the right-side chrome off-canvas when the tabs
      // outgrow the available width. Tabs stay keyboard-reachable: focusing
      // an off-screen tab scrolls it into view natively.
      min-width: 0;
      overflow-x: auto;
      scrollbar-width: thin;
      .tab {
        display: flex;
        align-items: center;
        flex: none;
        white-space: nowrap;
        padding: 0 var(--ss-row-px);
        min-height: var(--ss-s-6); // ≥24px hit target at sm
        color: var(--ss-fg-faint);
        border-inline-end: 1px solid var(--ss-line);
        cursor: pointer;
        font: 500 var(--ss-ui-md) var(--ss-font-mono);
        background: transparent;
        border-block: 0;
        border-inline-start: 0;
        text-decoration: none;
        transition:
          color var(--ss-dur-fast) var(--ss-ease),
          background var(--ss-dur-fast) var(--ss-ease),
          box-shadow var(--ss-dur-fast) var(--ss-ease);

        &:hover {
          color: var(--ss-fg);
          background: var(--ss-hover);
        }
        .n {
          color: var(--ss-fg-faint);
          margin-inline-end: var(--ss-gap-xs);
        }
        &.active {
          color: var(--ss-fg);
          background: color-mix(in srgb, var(--ss-accent) 6%, transparent);
          box-shadow: inset 0 -2px 0 var(--ss-primary);
        }
        &.active .n {
          color: var(--ss-primary);
        }
      }
    }
    .grow {
      flex: 1;
    }
    .dot {
      width: 6px;
      height: 6px;
      background: var(--ss-primary);
      display: inline-block;
    }
    .stat {
      font-variant-numeric: tabular-nums;
      // DS-0068: 4px = --ss-s-1. The remaining hardcoded px in this block
      // (6px dot, 2px clock separators) have no matching --ss-s-*/--ss-gap-*
      // value at md and stay literal rather than inventing new tokens; the tab
      // number's margin reads --ss-gap-xs (6px at md) so it rescales.
      .k {
        color: var(--ss-fg-faint);
        margin-inline-end: var(--ss-s-1);
      }
      .v {
        color: var(--ss-fg);
      }
    }
    .clock {
      color: var(--ss-fg);
      font-variant-numeric: tabular-nums;
      .sep {
        color: var(--ss-fg-faint);
        margin-inline: 2px;
      }
    }
    // The ⌘K chip renders through <Kbd> (DS-0139); the wrapper only keeps the
    // glyph decorative (aria-hidden) and vertically centered.
    .kbd {
      display: inline-flex;
      align-items: center;
    }
    // Shown only where the Kbd chip hides itself (DS-0157) — same capability query as Kbd.
    .touch {
      display: none;
      align-items: center;
      color: var(--ss-fg-muted);
    }
    @media (hover: none) and (pointer: coarse) {
      .touch {
        display: inline-flex;
      }
    }

    // Responsive collapse (DS-0082, documented breakpoints above): drop the
    // optional stat segments first, then the tab strip, at narrow widths so
    // the brand/clock/command/user controls stay reachable. Consumers wanting
    // tabs on small screens pair the Topbar with `BottomNav`; the strip itself
    // never overflows the bar (it scrolls — see `.ws`).
    @media (max-width: $bp-stats-collapse) {
      .collapsible {
        display: none;
      }
    }
    @media (max-width: $bp-tabs-collapse) {
      .ws {
        display: none;
      }
      // The clock is read-only chrome (phones show their own): it goes with the strip,
      // so the brand, services, command and user controls fit a phone-width bar.
      .clock {
        display: none;
      }
      .seg {
        padding-inline: var(--ss-gap-sm);
      }
    }
  }

  // theme.css draws an animated underline under every <a> (`a::before`). These anchors are
  // component chrome, not prose links — cancel it here so the reset also ships in vanilla.css
  // (DS-0150; the specificity of a scoped class beats the global element rule).
  .tab::before,
  .skip::before {
    content: none;
  }
</style>
