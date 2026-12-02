/**
 * Popover core (DS-0197) — the one place the popover's behaviour is decided: a non-modal panel
 * anchored to a trigger. Pure functions over a small state object: an event comes in, a
 * {@link PopoverAction} comes out, and the caller applies it (Popover.svelte to its `$state`,
 * `vanilla/popover.ts` to the DOM). No DOM, no Svelte. Sibling of `menu.ts`.
 */

/**
 * Why the popover opened or closed; passed to `onOpenChange` / `ss:openchange`. `hover`,
 * `focus` and `leave` only occur with `openOn: 'hover'` (DS-0206).
 */
export type PopoverReason = 'trigger' | 'escape' | 'outside' | 'tab' | 'hover' | 'focus' | 'leave'

/**
 * What opens the panel. `press` (default): the trigger toggles it and opening moves focus in.
 * `hover`: a hover card — pointer hover or keyboard focus on the trigger *peeks* it open
 * without moving focus, the pointer may travel onto the panel, and leaving both closes it
 * after a grace period; a press on the trigger *activates* it instead (DS-0206).
 */
export type PopoverOpenOn = 'press' | 'hover'

/** Hover-mode timing (ms): a short intent delay before opening, a grace period before closing. */
export const POPOVER_HOVER_OPEN_DELAY = 100
export const POPOVER_HOVER_CLOSE_DELAY = 150

export interface PopoverOpenChangeDetails {
  reason: PopoverReason
}

export interface PopoverState {
  open: boolean
}

export type PopoverAction =
  /** Show the panel and move focus into it (first focusable element, else the panel). */
  | { type: 'open'; reason: PopoverReason }
  /** Show the panel and leave focus where it is (hover mode: hover, focus, a touch tap). */
  | { type: 'peek'; reason: PopoverReason }
  | { type: 'close'; returnFocus: boolean; reason: PopoverReason }
  /** Hover mode: the trigger was pressed — run the trigger's own action (`onactivate`). */
  | { type: 'activate' }

/** A key the popover handles: its action, and whether the browser default must be cancelled. */
export interface PopoverKeyResult {
  action: PopoverAction | null
  preventDefault: boolean
}

/**
 * Where focus went when it left an element of the popover: to another element `inside` it
 * (trigger or panel), to an element `outside` it, or `nowhere` (the window lost focus, or a
 * pointer landed on something that takes none).
 */
export type PopoverFocusTarget = 'inside' | 'outside' | 'nowhere'

const open = (state: PopoverState, reason: PopoverReason): PopoverAction | null =>
  state.open ? null : { type: 'open', reason }

const close = (
  state: PopoverState,
  returnFocus: boolean,
  reason: PopoverReason,
): PopoverAction | null => (state.open ? { type: 'close', returnFocus, reason } : null)

/** Open from code (`openPopover`). */
export function popoverOpen(state: PopoverState): PopoverAction | null {
  return open(state, 'trigger')
}

/** Close from code (`closePopover`). */
export function popoverClose(state: PopoverState, returnFocus = true): PopoverAction | null {
  return close(state, returnFocus, 'trigger')
}

const peek = (state: PopoverState, reason: PopoverReason): PopoverAction | null =>
  state.open ? null : { type: 'peek', reason }

/** How a hover-mode press arrived, for {@link popoverTriggerPress}. */
export interface PopoverPressOptions {
  openOn?: PopoverOpenOn
  /** `PointerEvent.pointerType` of the press, or `''` for a keyboard click. */
  pointerType?: string
  /** The trigger has its own action (`onactivate` / an `ss:activate` listener). */
  hasAction?: boolean
}

/**
 * The trigger was pressed. Press mode: toggle. Hover mode: a touch or pen tap on a closed card
 * peeks it open (there is no hover to do it); otherwise the press activates the trigger's own
 * action when it has one, and toggles the card (without moving focus) when it does not.
 */
export function popoverTriggerPress(
  state: PopoverState,
  options: PopoverPressOptions = {},
): PopoverAction | null {
  if (options.openOn !== 'hover') {
    return state.open ? close(state, true, 'trigger') : open(state, 'trigger')
  }
  const touch = options.pointerType === 'touch' || options.pointerType === 'pen'
  if (touch && !state.open) return peek(state, 'trigger')
  if (options.hasAction) return { type: 'activate' }
  return state.open ? close(state, false, 'trigger') : peek(state, 'trigger')
}

/** Hover mode: the pointer rested on the trigger or the panel (after the open delay). */
export function popoverHoverEnter(state: PopoverState): PopoverAction | null {
  return peek(state, 'hover')
}

/** Hover mode: the pointer left the trigger and the panel (after the close grace period). */
export function popoverHoverLeave(state: PopoverState): PopoverAction | null {
  return close(state, false, 'leave')
}

/**
 * Focus arrived on the trigger. Hover mode peeks the card open so keyboard users get what a
 * hover shows; Tab then moves on into the panel. Press mode ignores it.
 */
export function popoverFocusIn(
  state: PopoverState,
  openOn: PopoverOpenOn = 'press',
): PopoverAction | null {
  return openOn === 'hover' ? peek(state, 'focus') : null
}

/**
 * A key anywhere in the popover (trigger or panel). Escape closes an open popover and hands
 * focus back to the trigger. `null` = not a popover key (or nothing to close): let it through,
 * so an enclosing surface still sees it.
 */
export function popoverKey(state: PopoverState, key: string): PopoverKeyResult | null {
  if (key !== 'Escape' || !state.open) return null
  return { action: close(state, true, 'escape'), preventDefault: true }
}

/** A pointer went down outside the popover: dismiss without pulling focus back. */
export function popoverOutsidePress(state: PopoverState): PopoverAction | null {
  return close(state, false, 'outside')
}

/**
 * Focus left an element of the popover. Tabbing out (focus lands on an element outside) closes
 * it and lets focus go on; moving between the trigger and the panel, or losing focus to nothing,
 * does not — the popover is persistent.
 */
export function popoverFocusOut(state: PopoverState, to: PopoverFocusTarget): PopoverAction | null {
  return to === 'outside' ? close(state, false, 'tab') : null
}

// --- attributes ---------------------------------------------------------------
// Strings, not booleans, so the Svelte spread and the vanilla `setAttribute` write the same DOM.

export function popoverTriggerAttrs(isOpen: boolean) {
  return { 'aria-haspopup': 'dialog', 'aria-expanded': isOpen ? 'true' : 'false' } as const
}

/**
 * The panel: a non-modal dialog (no `aria-modal`), focusable from code so focus has somewhere
 * to land when the content holds nothing focusable. Closed-state hiding (`inert`) is written by
 * the caller.
 */
export function popoverPanelAttrs() {
  return { role: 'dialog', tabindex: -1 } as const
}
