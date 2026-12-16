<script lang="ts">
  // ─────────────────────────────────────────────────────────────────────────
  // Modal (DS-0094). Built on the native <dialog> element so the platform
  // hands us a focus trap, Esc-to-close and an inert ::backdrop for free.
  //
  // `open` is $bindable; an $effect mirrors it onto the dialog via
  // showModal()/close(). The dialog's native `close` event syncs `open` back
  // to false and fires `onclose`. Esc is native; when `closeOnEsc` is false we
  // intercept the `cancel` event and preventDefault(). Backdrop click closes
  // when `closeOnBackdrop`: a press that starts on the dialog itself (the inner
  // .panel covers the dialog's content box, so any hit on the dialog element is
  // the surrounding backdrop area) closes it on the click that follows.
  //
  // Naming (DS-0178): a custom `header` snippet receives the title id so it can
  // put `id={titleId}` on its heading; the dialog stays aria-labelledby that id.
  // While open, page scroll is locked on <html> (ref-counted helper shared with
  // the vanilla layer) and .body uses overscroll-behavior: contain.
  //
  // Zero radius; surface = --ss-bg-elev, border = --ss-line; tinted ::backdrop.
  // Component metrics are inline var(--ss-modal-*, fallback) so no global SCSS
  // is touched (DS-0094).
  // ─────────────────────────────────────────────────────────────────────────
  import type { Snippet } from 'svelte'
  import { resolveComponentSize, type Size } from '../config.js'
  import { lockScroll, unlockScroll } from '../vanilla/modal.js'
  import {
    modalBackdropPress,
    modalCancel,
    modalClosed,
    modalDismissPress,
    type ModalAction,
    type ModalCloseDetails,
    type ModalReason,
    type ModalState,
  } from '../core/modal.js'

  interface Props {
    /** Whether the modal is shown. Bindable — sync it from caller state. */
    open?: boolean
    /**
     * Title rendered in the header; also wires `aria-labelledby`. With a custom `header`
     * snippet the title is not rendered but still names the dialog (as `aria-label`) unless
     * the snippet labels it via the `titleId` it receives.
     */
    title?: string
    /** Token size (sm|md|lg); controls max-width. Inherits the global size when unset. */
    size?: Size
    /**
     * Fill the viewport instead of rendering a centred, capped panel (DS-0145).
     * The size axis no longer affects width, and — since the panel is full-bleed —
     * there is no backdrop left to click, so `closeOnBackdrop` is unreachable:
     * the close button and Esc are the exits. Drive responsiveness from the
     * caller (`fullscreen={width < 640}`). @default false
     */
    fullscreen?: boolean
    /** Clicking the backdrop (outside the panel) closes the modal. @default true */
    closeOnBackdrop?: boolean
    /** Esc closes the modal. When false, Esc is swallowed (cancel prevented). @default true */
    closeOnEsc?: boolean
    /** Styling hint for destructive dialogs (tints the accent rail/title). @default false */
    danger?: boolean
    /** Accessible name when no `title` is set (maps to aria-label on the dialog). */
    'aria-label'?: string
    /**
     * Called after the dialog has closed, with why (`details.reason`: escape · backdrop ·
     * button · programmatic — the last one covers the `open` prop, a direct `.close()` and a
     * `<form method="dialog">`).
     */
    onclose?: (details: ModalCloseDetails) => void
    /**
     * Header content; replaces the default title row when provided. Receives the id the
     * dialog's `aria-labelledby` points at — put it on your heading (`id={titleId}`) so the
     * dialog keeps its accessible name.
     */
    header?: Snippet<[string]>
    /** Footer content (typically action buttons). */
    footer?: Snippet
    /** Body content. */
    children: Snippet
  }

  let {
    open = $bindable(false),
    title,
    size,
    fullscreen = false,
    closeOnBackdrop = true,
    closeOnEsc = true,
    danger = false,
    'aria-label': ariaLabel,
    onclose,
    header,
    footer,
    children,
  }: Props = $props()

  let dialog = $state<HTMLDialogElement | null>(null)

  // Stable id so the dialog's `aria-labelledby` can point at the title element.
  const uid = $props.id()
  const titleId = $derived(`${uid}-title`)

  // Naming. Default header: the <h2> carries titleId (no redundant aria-label).
  // Custom header: aria-labelledby points at titleId (the snippet is handed it);
  // `title` / `aria-label` ride along as aria-label, which accessible-name
  // computation falls back to if the snippet never renders that id.
  const labelledBy = $derived(title || (header && !ariaLabel) ? titleId : undefined)
  const labelAttr = $derived(header ? (ariaLabel ?? title) : title ? undefined : ariaLabel)

  // Dev aid: a custom header that neither uses titleId nor has a title/aria-label
  // fallback leaves the dialog unnamed (same warn pattern as Button/Icon).
  $effect(() => {
    if (!open || !header || title || ariaLabel || !dialog) return
    if (!dialog.querySelector(`[id="${titleId}"]`) && typeof console !== 'undefined') {
      console.warn(
        '[dssoca] Modal: a custom `header` must put the `titleId` it receives on its heading (or pass `title` / `aria-label`); this dialog has no accessible name.',
      )
    }
  })

  // Lock the page behind the dialog while it is open; release on close/unmount.
  $effect(() => {
    if (!open) return
    lockScroll()
    return unlockScroll
  })

  // Mirror `open` onto the native dialog. showModal()/close() throw if called
  // in the wrong state, so guard on dialog.open before flipping it.
  $effect(() => {
    const el = dialog
    if (!el) return
    if (open && !el.open) el.showModal()
    else if (!open && el.open) el.close()
  })

  // The decisions (what closes the modal, and why) come from core/modal.ts; this file applies
  // them. `pending` remembers the reason between the action and the native `close` it causes.
  const modal = $derived<ModalState>({ open, closeOnEsc, closeOnBackdrop })
  let pending: ModalReason | null = null

  function run(action: ModalAction | null) {
    if (action?.type !== 'close') return
    pending = action.reason
    open = false
  }

  // A reason left over from a close that never happened must not label the next one.
  $effect(() => {
    if (open) pending = null
  })

  // Native `close` (Esc, form method=dialog, .close()) → sync state + notify.
  function onDialogClose() {
    const details = modalClosed(pending)
    pending = null
    if (open) open = false
    onclose?.(details)
  }

  // Esc dispatches `cancel` before `close`; swallow it when Esc is disabled.
  function onCancel(e: Event) {
    const result = modalCancel(modal, e.cancelable)
    if (result.preventDefault) e.preventDefault()
    pending = result.reason
  }

  // A press that starts on the <dialog> itself (not the inner .panel) is a
  // backdrop hit. Remembering where the press began avoids closing on a drag that
  // started inside the panel and was released on the backdrop.
  //
  // The dialog closes on the `click`, not on the pointerdown: closing hands focus
  // back to the opener, and if that happened on pointerdown the same gesture's
  // mousedown would then land on the page and blur it, leaving focus on <body>.
  let pressedBackdrop = false
  function onPointerDown(e: PointerEvent) {
    pressedBackdrop = e.target === dialog
  }
  function onClick(e: MouseEvent) {
    const hit = pressedBackdrop && e.target === dialog
    pressedBackdrop = false
    run(modalBackdropPress(modal, hit))
  }
</script>

<dialog
  bind:this={dialog}
  class="ss-modal"
  class:danger
  data-size-variant={resolveComponentSize('Modal', size)}
  data-fullscreen={fullscreen ? '' : undefined}
  aria-labelledby={labelledBy}
  aria-label={labelAttr}
  onclose={onDialogClose}
  oncancel={onCancel}
  onpointerdown={onPointerDown}
  onclick={onClick}
>
  <div class="panel">
    <header class="head">
      {#if header}
        {@render header(titleId)}
      {:else if title}
        <h2 class="title" id={titleId}>{title}</h2>
      {/if}
      <button
        type="button"
        class="close"
        aria-label="Close"
        onclick={() => run(modalDismissPress(modal))}>×</button
      >
    </header>

    <div class="body">
      {@render children()}
    </div>

    {#if footer}
      <footer class="foot">
        {@render footer()}
      </footer>
    {/if}
  </div>
</dialog>

<style lang="scss">
  // Native <dialog> ships UA defaults (margin, padding, border, max sizing) —
  // reset them so the token-driven surface is the only chrome.
  .ss-modal {
    padding: 0;
    border: 1px solid var(--ss-line);
    background: var(--ss-bg-elev);
    color: var(--ss-fg);
    box-shadow: var(--ss-shadow-pop);
    // Centred, capped width per size variant; never overflow the viewport.
    width: var(--ss-modal-w, 32rem);
    max-width: var(--ss-modal-max, calc(100vw - var(--ss-s-8)));
    max-height: var(--ss-modal-max-h, calc(100vh - var(--ss-s-16)));
    margin: auto;
    overflow: hidden; // .body owns the scroll

    &::backdrop {
      // Palette-derived scrim (no colour literal): the theme's black slot at 62%.
      background: var(--ss-modal-backdrop, color-mix(in srgb, var(--ss-black) 62%, transparent));
    }

    // size axis → max-width only (chrome metrics stay constant).
    &[data-size-variant='sm'] {
      --ss-modal-w: 24rem;
    }
    &[data-size-variant='lg'] {
      --ss-modal-w: 48rem;
    }

    // Fullscreen (DS-0145): fill the viewport — every cap, inset and the outer
    // border go, so the size axis above is inert. dvw/dvh account for mobile
    // browser chrome; vw/vh is the fallback for engines without them.
    &[data-fullscreen] {
      width: 100vw;
      height: 100vh;
      max-width: none;
      max-height: none;
      margin: 0;
      border: 0;

      @supports (height: 100dvh) {
        width: 100dvw;
        height: 100dvh;
      }
    }
  }

  .panel {
    display: flex;
    flex-direction: column;
    max-height: inherit;
  }

  // Fullscreen: the panel owns the full height, head/foot stay pinned and the
  // body takes the slack (it already owns the scroll).
  .ss-modal[data-fullscreen] .panel {
    height: 100%;
    max-height: none;
  }
  .ss-modal[data-fullscreen] .head,
  .ss-modal[data-fullscreen] .foot {
    flex: none;
  }
  .ss-modal[data-fullscreen] .body {
    flex: 1 1 auto;
    min-height: 0;
  }

  .head {
    display: flex;
    align-items: center;
    gap: var(--ss-modal-head-gap, var(--ss-s-3));
    padding: var(--ss-modal-pad-y, var(--ss-s-4)) var(--ss-modal-pad-x, var(--ss-s-5));
    border-bottom: 1px solid var(--ss-line);
  }

  .title {
    flex: 1 1 auto;
    margin: 0;
    min-width: 0;
    font-family: var(--ss-font-display, var(--ss-font-body));
    font-size: var(--ss-modal-title, var(--ss-size-h3));
    line-height: 1.2;
    color: var(--ss-fg);
  }

  // The accent for destructive dialogs lives on the title (no extra chrome).
  .ss-modal.danger .title {
    color: var(--ss-danger);
  }

  .close {
    flex: none;
    margin-inline-start: auto;
    appearance: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--ss-modal-close, var(--ss-s-8));
    height: var(--ss-modal-close, var(--ss-s-8));
    padding: 0;
    background: transparent;
    border: 1px solid transparent;
    color: var(--ss-fg-muted);
    font-size: var(--ss-size-h3);
    line-height: 1;
    cursor: pointer;
    transition:
      color var(--ss-dur-fast) var(--ss-ease),
      border-color var(--ss-dur-fast) var(--ss-ease);

    &:hover {
      color: var(--ss-fg);
      border-color: var(--ss-line-strong);
    }
    &:focus-visible {
      outline: 2px solid var(--ss-primary);
      outline-offset: 2px;
      color: var(--ss-fg);
    }
  }

  .body {
    padding: var(--ss-modal-pad-y, var(--ss-s-4)) var(--ss-modal-pad-x, var(--ss-s-5));
    overflow: auto;
    // A scroll that reaches the end of the body must not chain to the page.
    overscroll-behavior: contain;
    color: var(--ss-fg);
    font-family: var(--ss-font-body);
    line-height: var(--ss-leading, 1.5);
  }

  .foot {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: var(--ss-modal-foot-gap, var(--ss-s-2));
    padding: var(--ss-modal-pad-y, var(--ss-s-4)) var(--ss-modal-pad-x, var(--ss-s-5));
    border-top: 1px solid var(--ss-line);
  }
</style>
