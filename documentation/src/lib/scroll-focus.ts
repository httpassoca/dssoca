/**
 * Keyboard access for horizontally scrolling boxes (code blocks, wide tables).
 *
 * A box that scrolls must be reachable from the keyboard, or its clipped part
 * can only be read with a mouse (WCAG 2.1.1, axe `scrollable-region-focusable`).
 * Giving every `<pre>` a tab stop would fill long pages with useless stops, so
 * this only adds `tabindex="0"` to the boxes that actually overflow, and
 * re-checks when their size changes (viewport, size axis, font load).
 *
 * Use as a Svelte attachment on a container: `<article {@attach scrollFocus('pre, table')}>`,
 * or on the scrolling element itself: `<pre {@attach scrollFocus()}>`.
 */

/** Whether the element's content is wider than its box. */
export function overflowsInline(el: Pick<HTMLElement, 'scrollWidth' | 'clientWidth'>): boolean {
  return el.scrollWidth > el.clientWidth + 1
}

/** Add or remove the tab stop on one element to match its overflow. */
export function syncScrollFocus(el: HTMLElement): void {
  if (overflowsInline(el)) {
    // Leave an author-set tabindex alone; only manage the ones added here.
    if (el.hasAttribute('tabindex')) return
    el.setAttribute('tabindex', '0')
    el.dataset.scrollFocus = ''
  } else if (el.dataset.scrollFocus !== undefined) {
    el.removeAttribute('tabindex')
    delete el.dataset.scrollFocus
  }
}

export function scrollFocus(selector?: string) {
  return (root: HTMLElement) => {
    const targets = () =>
      selector ? Array.from(root.querySelectorAll<HTMLElement>(selector)) : [root]
    const sync = () => targets().forEach(syncScrollFocus)
    sync()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(sync)
    ro.observe(root)
    targets().forEach((el) => ro.observe(el))
    return () => ro.disconnect()
  }
}
