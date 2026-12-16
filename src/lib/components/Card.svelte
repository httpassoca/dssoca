<script lang="ts">
  import type { Snippet } from 'svelte'
  import { resolveComponentSize, type Size } from '../config.js'

  interface Props {
    /** Heading text, or a Snippet for inline icons/badges in the title. */
    title?: string | Snippet
    /** Secondary label rendered to the right of the title. */
    meta?: string
    /** Muted description rendered under the heading. */
    description?: string
    /** Header controls (buttons, menus) rendered to the right. */
    action?: Snippet
    /** Full-bleed visual rendered above the head (zero side padding). */
    media?: Snippet
    /** Footer band mirroring the head, rendered only when provided. */
    footer?: Snippet
    children: Snippet
    /** Makes the whole card a primary link to this href. */
    href?: string
    /**
     * Off-site `href` (DS-0158): the overlay link opens in a new tab with
     * `rel="noopener noreferrer"` and announces "(opens in a new tab)" — Sidebar's `external`
     * convention.
     */
    external?: boolean
    /**
     * Makes the whole card clickable via a stretched overlay `<button>` (native Enter/Space).
     * Ignored as the target when `href` is set (it then runs as the link's click handler).
     */
    onclick?: (e: MouseEvent | KeyboardEvent) => void
    /** Surface style: outlined (default) or elevated (shadow tokens). */
    variant?: 'outlined' | 'elevated'
    /** Token size (sm|md|lg); inherits the global size when unset. */
    size?: Size
    /** Heading level for the title (aria-level), for correct document outline. */
    titleLevel?: number
  }
  let {
    title,
    meta,
    description,
    action,
    media,
    footer,
    children,
    href,
    external = false,
    onclick,
    variant = 'outlined',
    size,
    titleLevel = 3,
  }: Props = $props()

  // A stable id so the region can be labelled by its title for assistive tech.
  const titleId = $props.id()
  // The new-tab hint gets its own id: `aria-labelledby` replaces the link's content, so naming
  // the overlay by the title alone would silently drop "(opens in a new tab)".
  const newTabId = `${titleId}-nt`
  // Leading space so the referenced text reads "<title> (opens in a new tab)".
  const NEW_TAB_HINT = ' (opens in a new tab)'

  const isTitleSnippet = $derived(typeof title === 'function')
  const interactive = $derived(Boolean(href || onclick))
</script>

<!--
  The root is never itself interactive (DS-0183): a clickable card renders ONE stretched
  overlay control (an <a> for `href`, a <button> for `onclick`) so the heading and the `action`
  controls keep their own semantics and keyboard handling. A titled card is a named region —
  aria-labelledby is not allowed on a role-less <div>.
-->
<div
  class="ss-card"
  class:elevated={variant === 'elevated'}
  class:interactive
  data-size-variant={resolveComponentSize('Card', size)}
  role={title ? 'region' : undefined}
  aria-labelledby={title ? titleId : undefined}
>
  {#if media}
    <div class="media">{@render media()}</div>
  {/if}
  {#if title || meta || description || action}
    <div class="head">
      <div class="heading">
        <div class="title" id={titleId} role="heading" aria-level={titleLevel}>
          {#if isTitleSnippet}
            {@render (title as Snippet)()}
          {:else}
            {title}
          {/if}
        </div>
        {#if description}<div class="desc">{description}</div>{/if}
      </div>
      <div class="actions">
        {#if meta}<div class="meta">{meta}</div>{/if}
        {#if action}{@render action()}{/if}
      </div>
    </div>
  {/if}
  <div class="body">
    {@render children()}
  </div>
  {#if footer}
    <div class="foot">{@render footer()}</div>
  {/if}
  {#if href}
    <a
      class="overlay"
      {href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      {onclick}
      aria-labelledby={title ? (external ? `${titleId} ${newTabId}` : titleId) : undefined}
    >
      <span class="sr-only"
        >{typeof title === 'string' ? title : 'Open'}{#if external}<span id={newTabId}
            >{NEW_TAB_HINT}</span
          >{/if}</span
      >
    </a>
  {:else if onclick}
    <button type="button" class="overlay" {onclick} aria-labelledby={title ? titleId : undefined}>
      <span class="sr-only">{typeof title === 'string' ? title : 'Open'}</span>
    </button>
  {/if}
</div>

<style lang="scss">
  .ss-card {
    position: relative;
    border: 1px solid var(--ss-line);
    background: var(--ss-bg-elev);
    border-radius: 0;

    &.elevated {
      border-color: transparent;
      box-shadow: var(--ss-shadow-1);
    }

    &.interactive {
      cursor: pointer;
      transition:
        box-shadow var(--ss-dur-fast) var(--ss-ease),
        border-color var(--ss-dur-fast) var(--ss-ease);

      &:hover {
        border-color: var(--ss-line-strong);
      }
      &.elevated:hover {
        box-shadow: var(--ss-shadow-2);
      }
      &:focus-within {
        border-color: var(--ss-line-strong);
      }
    }
  }

  .media {
    // Full-bleed: zero side padding, sits above the head.
    display: block;
    line-height: 0;
    :global(img),
    :global(svg),
    :global(video) {
      display: block;
      width: 100%;
    }
  }

  .head {
    padding: var(--ss-panel-head-py) var(--ss-panel-head-px);
    border-block-end: 1px solid var(--ss-line);
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--ss-gap-sm);
    font-family: var(--ss-font-mono);
    font-size: var(--ss-ui-sm);
    color: var(--ss-fg-faint);
    text-transform: uppercase;
    letter-spacing: 0.06em;

    .heading {
      display: flex;
      flex-direction: column;
      gap: var(--ss-s-1);
      min-width: 0;
    }
    .title {
      color: var(--ss-fg);
      letter-spacing: 0.06em;
    }
    .desc {
      color: var(--ss-fg-muted);
      text-transform: none;
      letter-spacing: normal;
      font-family: var(--ss-font-body);
    }
    .meta {
      color: var(--ss-fg-faint);
      text-transform: lowercase;
      letter-spacing: 0.04em;
    }
  }

  // Header controls sit above the link overlay so nested controls stay clickable.
  .actions {
    position: relative;
    z-index: 1;
    display: flex;
    gap: var(--ss-gap);
    align-items: center;
  }

  .body {
    padding: var(--ss-panel-body-py) var(--ss-panel-body-px);
  }

  .foot {
    position: relative;
    z-index: 1;
    padding: var(--ss-panel-head-py) var(--ss-panel-head-px);
    border-block-start: 1px solid var(--ss-line);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--ss-gap-sm);
    font-family: var(--ss-font-mono);
    font-size: var(--ss-ui-sm);
    color: var(--ss-fg-faint);
  }

  // Single primary link/button spanning the whole card via an ::after overlay. The control
  // itself is visually empty (sr-only label), so the focus ring is drawn on the stretched
  // ::after, inset so the card's own box never clips it.
  .overlay {
    position: static;
    // Take no room in the card's flow: a <button> is inline-block, so left alone it adds an
    // empty line box (a visible gap) under the footer.
    display: block;
    block-size: 0;
    appearance: none;
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
    &::after {
      content: '';
      position: absolute;
      inset: 0;
      z-index: 0;
    }
    &:focus-visible {
      outline: none;
    }
    &:focus-visible::after {
      outline: 2px solid var(--ss-primary);
      outline-offset: -2px;
    }
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

  // theme.css draws an animated underline under every <a> (`a::before`). These anchors are
  // component chrome, not prose links — cancel it here so the reset also ships in vanilla.css
  // (DS-0150; the specificity of a scoped class beats the global element rule).
  .overlay::before {
    content: none;
  }
</style>
