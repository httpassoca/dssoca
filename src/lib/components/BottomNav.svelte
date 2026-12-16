<script module lang="ts">
  import type { IconName } from './Icon.svelte'

  /** One tab in the bottom navigation bar. */
  export interface BottomNavItem {
    /** Stable id — matched against `active` and passed to `onSelect`. */
    id: string
    /** Visible label rendered under the icon. */
    label: string
    /** Leading glyph (shared `Icon` component). */
    icon: IconName
    /** Optional URL — when set the tab renders as a real `<a href>`. */
    href?: string
    /** Optional count/label rendered as a small square badge on the icon. */
    badge?: string | number
    /** Renders the tab inert: no navigation/onSelect, `aria-disabled`, out of the tab order. */
    disabled?: boolean
  }
</script>

<script lang="ts">
  import Icon from './Icon.svelte'
  import { resolveComponentSize, type Size } from '../config.js'
  import {
    bottomNavBadgeText,
    bottomNavHasBadge,
    bottomNavPress,
    bottomNavTabAttrs,
    bottomNavTabElement,
  } from '../core/bottom-nav.js'

  interface Props {
    /** Tabs to render, left → right, in equal-width columns. */
    items?: BottomNavItem[]
    /** Id of the active tab; highlighted + `aria-current="page"`. */
    active?: string
    /** Fired with the tab id on activation (also fires for `href` tabs as an SPA fallback). */
    onSelect?: (id: string) => void
    /** Accessible name for the wrapping `<nav>` landmark. */
    ariaLabel?: string
    /** Token size (sm|md|lg); inherits the global size when unset. */
    size?: Size
  }

  const DEFAULT_ITEMS: BottomNavItem[] = [
    { id: 'home', label: 'Home', icon: 'grid' },
    { id: 'services', label: 'Services', icon: 'database' },
    { id: 'activity', label: 'Activity', icon: 'activity' },
    { id: 'account', label: 'Account', icon: 'user' },
  ]

  let { items = DEFAULT_ITEMS, active, onSelect, ariaLabel = 'Primary', size }: Props = $props()

  // Behaviour lives in `core/bottom-nav.ts`: which element a tab is, what a press does and
  // the state attributes are decided there; this file renders the result.
  function activate(item: BottomNavItem, e: MouseEvent) {
    const press = bottomNavPress(item)
    if (press.preventDefault) e.preventDefault()
    if (press.select) onSelect?.(item.id)
  }

  const sizeAttr = $derived(resolveComponentSize('BottomNav', size))
</script>

<nav class="ss-bottom-nav" aria-label={ariaLabel} data-size-variant={sizeAttr}>
  <ul class="list">
    {#each items as item (item.id)}
      {@const attrs = bottomNavTabAttrs(item, active)}
      {@const current = attrs['aria-current'] === 'page'}
      <li class="row">
        {#if bottomNavTabElement(item) === 'a'}
          <a
            class="tab {current ? 'active' : ''}"
            href={item.href}
            {...attrs}
            onclick={(e) => activate(item, e)}
          >
            <span class="glyph">
              <Icon name={item.icon} px={20} />
              {#if bottomNavHasBadge(item)}
                <span class="badge" aria-hidden="true">{item.badge}</span>
              {/if}
            </span>
            <span class="label">{item.label}</span>
            {#if bottomNavHasBadge(item)}
              <span class="sr-only">{bottomNavBadgeText(item)}</span>
            {/if}
          </a>
        {:else}
          <!-- Disabled href tabs also land here (DS-0078): a natively disabled
               <button> is reliably inert + skipped by the tab order, where a
               dead <a> would need tabindex/role juggling. -->
          <button
            type="button"
            class="tab {current ? 'active' : ''}"
            class:disabled={item.disabled}
            disabled={item.disabled || undefined}
            {...attrs}
            onclick={(e) => activate(item, e)}
          >
            <span class="glyph">
              <Icon name={item.icon} px={20} />
              {#if bottomNavHasBadge(item)}
                <span class="badge" aria-hidden="true">{item.badge}</span>
              {/if}
            </span>
            <span class="label">{item.label}</span>
            {#if bottomNavHasBadge(item)}
              <span class="sr-only">{bottomNavBadgeText(item)}</span>
            {/if}
          </button>
        {/if}
      </li>
    {/each}
  </ul>
</nav>

<style lang="scss">
  .ss-bottom-nav {
    // --- local token fallbacks ----------------------------------------------
    // Authored source of truth lives in src/styles/components/_bottom-nav.scss;
    // these fallbacks keep the bar self-contained and rescaling even when the
    // global partial isn't present, reusing the shell/icon/ui scale tokens.
    --_bar-h: var(--ss-bottom-nav-h, var(--ss-shell-top-h, 48px));
    --_pad-x: var(--ss-bottom-nav-px, var(--ss-s-2, 8px));
    --_tab-py: var(--ss-bottom-nav-tab-py, var(--ss-s-1, 4px));
    --_gap: var(--ss-bottom-nav-gap, 4px);
    --_label-fs: var(--ss-bottom-nav-label-fs, var(--ss-ui-xs, 11px));
    // Badge metrics (DS-0068): canonical sm/md/lg values live in the global
    // partial; these md fallbacks (+ the per-size blocks below, which match a
    // local `size` prop) keep the badge self-contained and rescaling without it.
    --_badge-top: var(--ss-bottom-nav-badge-top, -6px);
    --_badge-dx: var(--ss-bottom-nav-badge-dx, 6px);
    --_badge-min-w: var(--ss-bottom-nav-badge-min-w, 14px);
    --_badge-h: var(--ss-bottom-nav-badge-h, 14px);
    --_badge-fs: var(--ss-bottom-nav-badge-fs, 9px);
    --_badge-px: var(--ss-bottom-nav-badge-px, 3px);

    &[data-size-variant='sm'] {
      --_badge-top: var(--ss-bottom-nav-badge-top, -5px);
      --_badge-dx: var(--ss-bottom-nav-badge-dx, 5px);
      --_badge-min-w: var(--ss-bottom-nav-badge-min-w, 12px);
      --_badge-h: var(--ss-bottom-nav-badge-h, 12px);
      --_badge-fs: var(--ss-bottom-nav-badge-fs, 8px);
      --_badge-px: var(--ss-bottom-nav-badge-px, 2px);
    }
    &[data-size-variant='lg'] {
      --_badge-top: var(--ss-bottom-nav-badge-top, -7px);
      --_badge-dx: var(--ss-bottom-nav-badge-dx, 7px);
      --_badge-min-w: var(--ss-bottom-nav-badge-min-w, 16px);
      --_badge-h: var(--ss-bottom-nav-badge-h, 16px);
      --_badge-fs: var(--ss-bottom-nav-badge-fs, 10px);
      --_badge-px: var(--ss-bottom-nav-badge-px, 4px);
    }

    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 30;
    box-sizing: border-box;
    // Safe-area: reserve the device inset below the bar (notch/home indicator).
    padding-block-end: env(safe-area-inset-bottom, 0px);
    background: color-mix(in srgb, var(--ss-bg) 88%, transparent);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    // Top separator drawn OUTSIDE the box (DS-0122): a 1px hairline painted via
    // box-shadow rather than border-top, so it never consumes layout space
    // inside the box-sizing: border-box nav (the --_bar-h / min-height math is
    // unaffected). Visually identical to a 1px border, theme-tracking
    // var(--ss-line). The per-tab active accent stays a border-top (below) — a
    // distinct concern that never shares this property.
    box-shadow: 0 -1px 0 var(--ss-line);
    font-family: var(--ss-font-mono);

    .list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      grid-auto-flow: column;
      grid-auto-columns: 1fr; // equal-width columns
      align-items: stretch;
    }
    .row {
      display: flex;
    }

    .tab {
      flex: 1 1 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--_gap);
      width: 100%;
      // Bar height + ≥44px hit target (WCAG 2.5.8) at md/lg.
      min-height: max(var(--_bar-h), 44px);
      padding: var(--_tab-py) var(--_pad-x);
      box-sizing: border-box;
      cursor: pointer;
      text-decoration: none;
      color: var(--ss-fg-faint);
      background: none;
      border: 0;
      border-top: 2px solid transparent; // active accent rail (zero radius)
      font: inherit;
      transition:
        color var(--ss-dur-fast) var(--ss-ease),
        background var(--ss-dur-fast) var(--ss-ease);

      &:hover {
        color: var(--ss-fg);
      }
      &:focus-visible {
        outline: 2px solid var(--ss-primary);
        outline-offset: -2px;
      }

      // Selected: full-strength label on the faint accent wash (primary text on that wash
      // falls under 4.5:1 in the light theme); the glyph and the rail carry the accent.
      &.active {
        color: var(--ss-fg);
        background: color-mix(in srgb, var(--ss-accent) 6%, transparent);
        border-top-color: var(--ss-primary);
      }
      &.active .glyph {
        color: var(--ss-primary);
      }

      // Inert tab (DS-0078) — washed out, no hover affordance.
      &:disabled,
      &.disabled {
        cursor: default;
        opacity: 0.45;
        &:hover {
          color: var(--ss-fg-faint);
        }
      }
    }

    .glyph {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      line-height: 0;
    }

    .badge {
      position: absolute;
      top: var(--_badge-top);
      // Off the glyph's inline-end shoulder, so the badge mirrors under dir="rtl".
      inset-inline-start: calc(50% + var(--_badge-dx));
      min-width: var(--_badge-min-w);
      height: var(--_badge-h);
      padding: 0 var(--_badge-px);
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-family: var(--ss-font-mono);
      font-size: var(--_badge-fs);
      line-height: 1;
      font-variant-numeric: tabular-nums;
      // on-primary token (DS-0069) — flips with the theme (dark ink on the
      // neon dark-mode green, white on the deep light-mode green).
      color: var(--ss-fg-on-primary);
      background: var(--ss-primary);
      border-radius: 0;
    }

    .label {
      font-size: var(--_label-fs);
      line-height: 1;
      letter-spacing: 0.02em;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    // The badge count for AT, after the label (the visible badge is aria-hidden).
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

    @media (prefers-reduced-motion: reduce) {
      .tab {
        transition: none;
      }
    }
  }

  // theme.css draws an animated underline under every <a> (`a::before`). These anchors are
  // component chrome, not prose links — cancel it here so the reset also ships in vanilla.css
  // (DS-0150; the specificity of a scoped class beats the global element rule).
  .tab::before {
    content: none;
  }
</style>
