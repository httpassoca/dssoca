<script lang="ts">
  // ─────────────────────────────────────────────────────────────────────────
  // Switch — DS-0101. An accessible on/off toggle built on a native
  // `<button role="switch">`, so Space and Enter toggle for free. House rule:
  // zero border-radius (square track AND square thumb — no rounded pill). The
  // thumb slides on the inline axis between the two ends of the track; the
  // track fills with --ss-primary when on. Bindable `checked`, optional adjacent
  // `label` (clicking it toggles too), size-token density.
  // ─────────────────────────────────────────────────────────────────────────
  import { resolveComponentSize, type Size } from '../config.js'
  import {
    switchToggle,
    switchTrackAttrs,
    type SwitchChangeDetails,
    type SwitchReason,
  } from '../core/switch.js'

  interface Props {
    /** On/off state (bindable). */
    checked?: boolean
    /** Visible label rendered adjacent to the track; becomes the accessible name. */
    label?: string
    /**
     * Visually hide the label while keeping it as the accessible name — for
     * dense rows (settings lists) where the visible context sits elsewhere.
     */
    labelHidden?: boolean
    /** Id for the underlying button (label `for`-style association uses it). */
    id?: string
    /** Form field name (mirrored onto a data attribute for form integration). */
    name?: string
    /** Disable the switch: inert + non-toggling. */
    disabled?: boolean
    /** Token size (sm|md|lg); inherits the global size when unset. */
    size?: Size
    /** Id of an element that further describes the switch (→ aria-describedby). */
    describedby?: string
    /**
     * Fired after `checked` flips, with the new value and what flipped it
     * (`details.reason`: track · label).
     */
    onchange?: (checked: boolean, details: SwitchChangeDetails) => void
  }

  let {
    checked = $bindable(false),
    label,
    labelHidden = false,
    id,
    name,
    disabled = false,
    size,
    describedby,
    onchange,
  }: Props = $props()

  // Stable per-instance id so the visible label can be wired to the button as
  // its accessible name (aria-labelledby). Falls back to `$props.id()` when no
  // explicit `id` is supplied (SSR-stable, replaces a random default).
  const uid = $props.id()
  const buttonId = $derived(id ?? uid)
  const labelId = $derived(`${buttonId}-label`)

  // The decision lives in `core/switch.ts` (shared with vanilla/switch.ts).
  function toggle(reason: SwitchReason) {
    const next = switchToggle({ checked, disabled })
    if (next === null) return
    checked = next
    onchange?.(next, { reason })
  }

  const sizeAttr = $derived(resolveComponentSize('Switch', size))
</script>

<span
  class="ss-switch"
  class:has-label={label != null && !labelHidden}
  data-size-variant={sizeAttr}
>
  <button
    id={buttonId}
    type="button"
    {...switchTrackAttrs(checked)}
    class="track"
    class:on={checked}
    aria-labelledby={label != null ? labelId : undefined}
    aria-describedby={describedby}
    data-name={name}
    {disabled}
    onclick={() => toggle('track')}
  >
    <span class="thumb" aria-hidden="true"></span>
  </button>
  {#if label != null}
    <!-- Clicking the label toggles the switch (a11y: same target as the control). -->
    <span
      id={labelId}
      class="label"
      class:sr-only={labelHidden}
      onclick={() => toggle('label')}
      role="presentation">{label}</span
    >
  {/if}
</span>

<style lang="scss">
  .ss-switch {
    // Anchors the visually-hidden (absolute) label so it never escapes the row.
    position: relative;
    display: inline-flex;
    align-items: center;

    &.has-label {
      gap: var(--ss-switch-gap, var(--ss-gap-sm));
    }

    .track {
      // Track metrics are component-scoped with sane fallbacks (no global edits).
      position: relative;
      flex: 0 0 auto;
      display: inline-block;
      width: var(--ss-switch-w, 2.25rem);
      height: var(--ss-switch-h, 1.25rem);
      padding: var(--ss-switch-pad, 2px);
      // House rule: square track — zero radius, no pill.
      border-radius: 0;
      // --ss-fg-faint, not --ss-line: the track's ends are what make the thumb's
      // position (= the state) readable, so the edge needs ≥3:1 against the
      // surface (WCAG 1.4.11) — same rule as Checkbox / RadioGroup's box edge.
      border: 1px solid var(--ss-fg-faint);
      background: var(--ss-bg-elev);
      cursor: pointer;
      box-sizing: border-box;
      transition:
        background var(--ss-dur-fast) var(--ss-ease),
        border-color var(--ss-dur-fast) var(--ss-ease);

      .thumb {
        position: absolute;
        // Logical insets so the thumb starts at the inline-start end and slides
        // toward inline-end — mirrors automatically under `dir="rtl"`.
        inset-block-start: var(--ss-switch-pad, 2px);
        inset-inline-start: var(--ss-switch-pad, 2px);
        // Square thumb sized to the track height minus padding/border.
        width: var(--ss-switch-thumb, 1rem);
        height: var(--ss-switch-thumb, 1rem);
        border-radius: 0;
        background: var(--ss-fg);
        transition: inset-inline-start var(--ss-dur-fast) var(--ss-ease);
      }

      &.on {
        background: var(--ss-primary);
        border-color: var(--ss-primary);

        .thumb {
          background: var(--ss-bg);
          // Slide to the inline-end: the containing block is the track's padding
          // box, so 100% − thumb − padding parks it flush with the far end.
          inset-inline-start: calc(100% - var(--ss-switch-thumb, 1rem) - var(--ss-switch-pad, 2px));
        }
      }

      &:not(:disabled):hover {
        border-color: var(--ss-fg);
      }

      &.on:not(:disabled):hover {
        border-color: var(--ss-primary-hover);
        background: var(--ss-primary-hover);
      }

      // No :focus-visible override: the global base ring (2px solid
      // --ss-primary, offset 2px — _base.scss) is the visible focus cue.

      &:disabled {
        cursor: not-allowed;
        opacity: 0.45;
      }
    }

    .label {
      // 1.3 like Checkbox / RadioGroup: a wrapped label keeps readable leading.
      font: 500 var(--ss-control-font) / 1.3 var(--ss-font-body);
      color: var(--ss-fg);
      cursor: pointer;
      user-select: none;

      // `labelHidden`: out of flow and clipped, still the accessible name.
      &.sr-only {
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
    }

    &:has(.track:disabled) .label {
      cursor: not-allowed;
      opacity: 0.45;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ss-switch .track,
    .ss-switch .track .thumb {
      transition: none;
    }
  }
</style>
