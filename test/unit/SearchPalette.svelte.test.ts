import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest'
import { render, fireEvent } from '@testing-library/svelte'
import { createRawSnippet, tick } from 'svelte'
import { axe } from 'vitest-axe'
import SearchPalette, { type SearchPaletteItem } from '$lib/components/SearchPalette.svelte'
import { shortcuts } from '$lib/shortcuts.svelte'

// jsdom implements neither HTMLDialogElement.showModal()/close() nor
// Element.scrollIntoView(). Polyfill the bits the component relies on
// (same dance as the Modal suite).
beforeAll(() => {
  const proto = HTMLDialogElement.prototype
  if (!proto.showModal) {
    proto.showModal = function (this: HTMLDialogElement) {
      this.open = true
    }
  }
  if (!proto.close) {
    proto.close = function (this: HTMLDialogElement) {
      this.open = false
      this.dispatchEvent(new Event('close'))
    }
  }
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {}
  }
})

const snippet = (html: string) => createRawSnippet(() => ({ render: () => html }))

const axeOpts = {
  rules: {
    region: { enabled: false },
    'landmark-one-main': { enabled: false },
    'page-has-heading-one': { enabled: false },
    'color-contrast': { enabled: false },
  },
}

const navItems: SearchPaletteItem[] = [
  { id: 'home', label: 'Home', href: '/', group: 'Pages' },
  { id: 'tokens', label: 'Tokens', href: '/tokens', group: 'Pages', keywords: ['colors', 'São'] },
  { id: 'post-1', label: 'Release 0.12', href: '/blog/0-12', group: 'Posts', hint: 'changelog' },
  { id: 'theme', label: 'Toggle theme', group: 'Commands' },
]

const baseProps = () => ({ open: true, items: navItems })

const getInput = (container: HTMLElement) =>
  container.querySelector<HTMLInputElement>('.ss-search-palette input')!
const getOptions = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>('.ss-search-palette [role="option"]'))
const activeOption = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('.ss-search-palette [role="option"][aria-selected="true"]')

describe('SearchPalette — rendering', () => {
  it('renders a dialog with the ss-search-palette identity and opens it', () => {
    const { container } = render(SearchPalette, baseProps())
    const dialog = container.querySelector<HTMLDialogElement>('dialog.ss-search-palette')!
    expect(dialog).not.toBeNull()
    expect(dialog.open).toBe(true)
  })

  it('renders every item as an option, hrefs as real anchors', () => {
    const { container } = render(SearchPalette, baseProps())
    const options = getOptions(container)
    expect(options).toHaveLength(4)
    expect(options[0].tagName).toBe('A')
    expect(options[0]).toHaveAttribute('href', '/')
    // Command item (no href) is a button, not a link.
    const command = options.find((o) => o.textContent?.includes('Toggle theme'))!
    expect(command.tagName).toBe('BUTTON')
  })

  it('renders group labels in first-appearance order', () => {
    const { container } = render(SearchPalette, baseProps())
    const labels = Array.from(container.querySelectorAll('.group-label')).map(
      (el) => el.textContent,
    )
    expect(labels).toEqual(['Pages', 'Posts', 'Commands'])
  })

  it('puts ungrouped items first with a continuous flat index', () => {
    const items: SearchPaletteItem[] = [
      { id: 'a', label: 'Grouped', group: 'G' },
      { id: 'b', label: 'Loose' },
    ]
    const { container } = render(SearchPalette, { open: true, items })
    const options = getOptions(container)
    expect(options.map((o) => o.textContent?.trim())).toEqual(['Loose', 'Grouped'])
    // The first flat option is the active one.
    expect(activeOption(container)?.textContent).toContain('Loose')
  })

  it('renders the hint line and the default footer legend', () => {
    const { container, getByText } = render(SearchPalette, baseProps())
    expect(getByText('changelog')).toBeTruthy()
    expect(container.querySelector('.foot')).toHaveTextContent('↑↓ navigate · ↵ open · esc close')
  })

  it('footerText={false} hides the footer; a footer snippet replaces it', () => {
    const hidden = render(SearchPalette, { ...baseProps(), footerText: false })
    expect(hidden.container.querySelector('.foot')).toBeNull()
    const custom = render(SearchPalette, { ...baseProps(), footer: snippet('<b>legend</b>') })
    expect(custom.container.querySelector('.foot')).toHaveTextContent('legend')
  })

  it('reflects the size prop on data-size-variant', () => {
    const { container } = render(SearchPalette, { ...baseProps(), size: 'lg' })
    expect(container.querySelector('dialog.ss-search-palette')).toHaveAttribute(
      'data-size-variant',
      'lg',
    )
  })
})

describe('SearchPalette — combobox wiring', () => {
  it('wires combobox aria to the listbox and the active option', () => {
    const { container } = render(SearchPalette, baseProps())
    const input = getInput(container)
    expect(input).toHaveAttribute('role', 'combobox')
    expect(input).toHaveAttribute('aria-expanded', 'true')
    const listbox = container.querySelector('[role="listbox"]')!
    expect(input.getAttribute('aria-controls')).toBe(listbox.id)
    expect(input.getAttribute('aria-activedescendant')).toBe(activeOption(container)!.id)
  })

  it('puts the listbox group role on the inner <ul>, never on an <li>', () => {
    const { container } = render(SearchPalette, baseProps())
    const groups = Array.from(container.querySelectorAll('[role="listbox"] [role="group"]'))
    expect(groups.length).toBeGreaterThan(0)
    for (const g of groups) {
      expect(g.tagName).toBe('UL')
      expect(g).toHaveAttribute('aria-label')
      expect(g.querySelector('[role="option"]')).not.toBeNull()
    }
    expect(container.querySelector('li[role="group"]')).toBeNull()
  })

  it('drops aria-activedescendant when there are no results', async () => {
    const { container } = render(SearchPalette, baseProps())
    const input = getInput(container)
    await fireEvent.input(input, { target: { value: 'zzz-no-hit' } })
    expect(input).not.toHaveAttribute('aria-activedescendant')
    expect(input).toHaveAttribute('aria-expanded', 'false')
  })
})

describe('SearchPalette — filtering', () => {
  it('shows all items on an empty query (quick-jumps)', () => {
    const { container } = render(SearchPalette, baseProps())
    expect(getOptions(container)).toHaveLength(4)
  })

  it('filters by label substring, case-insensitively', async () => {
    const { container } = render(SearchPalette, baseProps())
    await fireEvent.input(getInput(container), { target: { value: 'RELEASE' } })
    const options = getOptions(container)
    expect(options).toHaveLength(1)
    expect(options[0]).toHaveTextContent('Release 0.12')
  })

  it('matches keywords with a diacritic fold ("sao" hits "São")', async () => {
    const { container } = render(SearchPalette, baseProps())
    await fireEvent.input(getInput(container), { target: { value: 'sao' } })
    const options = getOptions(container)
    expect(options).toHaveLength(1)
    expect(options[0]).toHaveTextContent('Tokens')
  })

  it('renders an empty state (emptyText / empty snippet) when nothing matches', async () => {
    const { container } = render(SearchPalette, { ...baseProps(), emptyText: 'nothing here' })
    await fireEvent.input(getInput(container), { target: { value: 'zzz' } })
    expect(container.querySelector('.state')).toHaveTextContent('nothing here')
    const custom = render(SearchPalette, { ...baseProps(), empty: snippet('<i>void</i>') })
    await fireEvent.input(getInput(custom.container), { target: { value: 'zzz' } })
    expect(custom.container.querySelector('.results i')).toHaveTextContent('void')
  })

  it('filter={false} renders items as given (consumer-owned filtering)', async () => {
    const { container } = render(SearchPalette, { ...baseProps(), filter: false })
    await fireEvent.input(getInput(container), { target: { value: 'zzz-no-hit' } })
    expect(getOptions(container)).toHaveLength(4)
  })

  it('resets the selection to the first result when the query changes', async () => {
    const { container } = render(SearchPalette, baseProps())
    const input = getInput(container)
    await fireEvent.keyDown(input, { key: 'ArrowDown' })
    expect(activeOption(container)).toHaveTextContent('Tokens')
    await fireEvent.input(input, { target: { value: 'to' } })
    await tick()
    expect(activeOption(container)?.id).toBe(getOptions(container)[0].id)
  })
})

describe('SearchPalette — keyboard', () => {
  it('ArrowDown/ArrowUp move the selection and wrap around', async () => {
    const { container } = render(SearchPalette, baseProps())
    const input = getInput(container)
    await fireEvent.keyDown(input, { key: 'ArrowUp' }) // wraps to the last
    expect(activeOption(container)).toHaveTextContent('Toggle theme')
    await fireEvent.keyDown(input, { key: 'ArrowDown' }) // wraps back to the first
    expect(activeOption(container)).toHaveTextContent('Home')
  })

  it('PageUp/PageDown jump to the first/last option', async () => {
    const { container } = render(SearchPalette, baseProps())
    const input = getInput(container)
    await fireEvent.keyDown(input, { key: 'PageDown' })
    expect(activeOption(container)).toHaveTextContent('Toggle theme')
    await fireEvent.keyDown(input, { key: 'PageUp' })
    expect(activeOption(container)).toHaveTextContent('Home')
  })

  it('skips disabled items when navigating', async () => {
    const items: SearchPaletteItem[] = [
      { id: 'a', label: 'First' },
      { id: 'b', label: 'Blocked', disabled: true },
      { id: 'c', label: 'Third' },
    ]
    const { container } = render(SearchPalette, { open: true, items })
    await fireEvent.keyDown(getInput(container), { key: 'ArrowDown' })
    expect(activeOption(container)).toHaveTextContent('Third')
  })

  it('Enter fires onselect with the active item and closes the palette', async () => {
    const onselect = vi.fn()
    const { container } = render(SearchPalette, {
      open: true,
      items: [{ id: 'cmd', label: 'Run' }],
      onselect,
    })
    const dialog = container.querySelector<HTMLDialogElement>('dialog.ss-search-palette')!
    await fireEvent.keyDown(getInput(container), { key: 'Enter' })
    expect(onselect).toHaveBeenCalledWith(expect.objectContaining({ id: 'cmd' }))
    expect(dialog.open).toBe(false)
  })

  it('stays open when onselect returns false', async () => {
    const { container } = render(SearchPalette, {
      open: true,
      items: [{ id: 'cmd', label: 'Run' }],
      onselect: () => false,
    })
    const dialog = container.querySelector<HTMLDialogElement>('dialog.ss-search-palette')!
    await fireEvent.keyDown(getInput(container), { key: 'Enter' })
    expect(dialog.open).toBe(true)
  })

  it('Enter on an href item clicks its rendered anchor', async () => {
    const onselect = vi.fn()
    const { container } = render(SearchPalette, { ...baseProps(), onselect })
    const anchor = getOptions(container)[0] as HTMLAnchorElement
    const click = vi.fn((e: MouseEvent) => e.preventDefault()) // jsdom can't navigate
    anchor.addEventListener('click', click)
    await fireEvent.keyDown(getInput(container), { key: 'Enter' })
    expect(click).toHaveBeenCalledTimes(1)
    expect(onselect).toHaveBeenCalledWith(expect.objectContaining({ id: 'home' }))
  })

  it('swallows Tab so focus stays on the input', async () => {
    const { container } = render(SearchPalette, baseProps())
    const e = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true, bubbles: true })
    getInput(container).dispatchEvent(e)
    expect(e.defaultPrevented).toBe(true)
  })
})

describe('SearchPalette — shortcut (registry-backed, DS-0139)', () => {
  // The shortcut registry is a module singleton — restore overrides and any
  // stubbed globals (platform mocks) after each test.
  afterEach(() => {
    shortcuts.resetOverrides()
    vi.unstubAllGlobals()
  })

  const getDialog = (container: HTMLElement) =>
    container.querySelector<HTMLDialogElement>('dialog.ss-search-palette')!
  const find = () => shortcuts.items.find((s) => s.id === 'ss:search-palette')

  it('registers ss:search-palette in the registry and unregisters on unmount', () => {
    const { unmount } = render(SearchPalette, { open: false, items: navItems })
    expect(find()).toMatchObject({
      id: 'ss:search-palette',
      label: 'Open search',
      keys: 'mod+k',
      scope: 'global',
    })
    unmount()
    expect(find()).toBeUndefined()
  })

  it('shortcut={false} registers nothing and ignores the chord', async () => {
    const { container } = render(SearchPalette, {
      open: false,
      items: navItems,
      shortcut: false as const,
    })
    expect(find()).toBeUndefined()
    await fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
    expect(getDialog(container).open).toBe(false)
  })

  it('Ctrl+K — not Meta+K — toggles the palette on non-Apple platforms', async () => {
    // DS-0139 behavior change: mod+k narrows to the platform modifier.
    const { container } = render(SearchPalette, { open: false, items: navItems })
    const dialog = getDialog(container)
    await fireEvent.keyDown(window, { key: 'k', metaKey: true })
    expect(dialog.open).toBe(false)
    await fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
    expect(dialog.open).toBe(true)
    // While open, the binding is focus-scoped inside the modal dialog: a
    // window-target chord no longer reaches it (SC 2.1.2 suppression)…
    expect(find()?.scope).toBe('focus')
    await fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
    expect(dialog.open).toBe(true)
    // …but from the palette's own input (where focus lives) it toggles closed.
    await fireEvent.keyDown(getInput(container), { key: 'k', ctrlKey: true })
    expect(dialog.open).toBe(false)
    expect(find()?.scope).toBe('global')
  })

  it('Meta+K — not Ctrl+K — toggles the palette on Apple platforms', async () => {
    vi.stubGlobal('navigator', { platform: 'MacIntel', userAgent: '' })
    const { container } = render(SearchPalette, { open: false, items: navItems })
    const dialog = getDialog(container)
    await fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
    expect(dialog.open).toBe(false)
    await fireEvent.keyDown(window, { key: 'k', metaKey: true })
    expect(dialog.open).toBe(true)
    await fireEvent.keyDown(getInput(container), { key: 'k', metaKey: true })
    expect(dialog.open).toBe(false)
  })

  it('obeys a user-level setEnabled(false) override', async () => {
    const { container } = render(SearchPalette, { open: false, items: navItems })
    shortcuts.setEnabled('ss:search-palette', false)
    await fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
    expect(getDialog(container).open).toBe(false)
    shortcuts.setEnabled('ss:search-palette', true)
    await fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
    expect(getDialog(container).open).toBe(true)
  })

  it('remap reroutes the trigger — both directions of the toggle', async () => {
    const { container } = render(SearchPalette, { open: false, items: navItems })
    const dialog = getDialog(container)
    shortcuts.remap('ss:search-palette', 'ctrl+shift+p')
    await fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
    expect(dialog.open).toBe(false)
    await fireEvent.keyDown(window, { key: 'p', ctrlKey: true, shiftKey: true })
    expect(dialog.open).toBe(true)
    // The focus-scoped (open) registration shares the id, so it follows too.
    await fireEvent.keyDown(getInput(container), { key: 'p', ctrlKey: true, shiftKey: true })
    expect(dialog.open).toBe(false)
  })
})

describe('SearchPalette — closing', () => {
  it('a backdrop press closes and fires onclose', async () => {
    const onclose = vi.fn()
    const { container } = render(SearchPalette, { ...baseProps(), onclose })
    const dialog = container.querySelector<HTMLDialogElement>('dialog.ss-search-palette')!
    // A press whose target IS the dialog (not the inner panel) = backdrop.
    await fireEvent.pointerDown(dialog)
    await fireEvent.click(dialog)
    expect(dialog.open).toBe(false)
    expect(onclose).toHaveBeenCalledTimes(1)
  })

  // Closing on the pointerdown hands focus back to the opener and then lets the same
  // gesture's mousedown blur it (focus on <body>). The close must wait for the click.
  it('stays open on the backdrop pointerdown and closes on the click that follows', async () => {
    const { container } = render(SearchPalette, baseProps())
    const dialog = container.querySelector<HTMLDialogElement>('dialog.ss-search-palette')!
    await fireEvent.pointerDown(dialog)
    expect(dialog.open).toBe(true)
    await fireEvent.click(dialog)
    expect(dialog.open).toBe(false)
  })

  it('does not close on a press that lands on the inner panel', async () => {
    const { container } = render(SearchPalette, baseProps())
    const dialog = container.querySelector<HTMLDialogElement>('dialog.ss-search-palette')!
    const panel = container.querySelector('.ss-search-palette .panel')!
    await fireEvent.pointerDown(panel)
    await fireEvent.click(panel)
    expect(dialog.open).toBe(true)
  })

  it('does not close on a drag that starts in the panel and ends on the backdrop', async () => {
    const { container } = render(SearchPalette, baseProps())
    const dialog = container.querySelector<HTMLDialogElement>('dialog.ss-search-palette')!
    const panel = container.querySelector('.ss-search-palette .panel')!
    await fireEvent.pointerDown(panel)
    // The browser targets the click at the common ancestor: the dialog.
    await fireEvent.click(dialog)
    expect(dialog.open).toBe(true)
  })

  it('a native close event syncs state (Esc path) and resets the query', async () => {
    const { container } = render(SearchPalette, baseProps())
    const input = getInput(container)
    await fireEvent.input(input, { target: { value: 'tok' } })
    const dialog = container.querySelector<HTMLDialogElement>('dialog.ss-search-palette')!
    dialog.close()
    await tick()
    expect(dialog.open).toBe(false)
    expect(input.value).toBe('')
  })

  it('resetOnClose={false} keeps the query across closes', async () => {
    const { container } = render(SearchPalette, { ...baseProps(), resetOnClose: false })
    const input = getInput(container)
    await fireEvent.input(input, { target: { value: 'tok' } })
    container.querySelector<HTMLDialogElement>('dialog.ss-search-palette')!.close()
    await tick()
    expect(input.value).toBe('tok')
  })
})

describe('SearchPalette — custom item snippet', () => {
  it('replaces the default row body', () => {
    const item = createRawSnippet((it: () => SearchPaletteItem) => ({
      render: () => `<span class="custom">${it().label.toUpperCase()}</span>`,
    }))
    const { container } = render(SearchPalette, {
      open: true,
      items: [{ id: 'a', label: 'Home' }],
      item,
    })
    expect(container.querySelector('[role="option"] .custom')).toHaveTextContent('HOME')
  })
})

describe('SearchPalette — a11y', () => {
  it('has no axe violations while open', async () => {
    const { container } = render(SearchPalette, baseProps())
    expect(await axe(container, axeOpts)).toHaveNoViolations()
  })
})

describe('SearchPalette — Front-End Checklist fixes (DS-0180)', () => {
  const getDialog = (container: HTMLElement) =>
    container.querySelector<HTMLDialogElement>('dialog.ss-search-palette')!

  afterEach(() => {
    document.documentElement.style.overflow = ''
  })

  it('renders a labelled close button that closes the palette', async () => {
    const onclose = vi.fn()
    const { container } = render(SearchPalette, { ...baseProps(), onclose })
    const close = container.querySelector<HTMLButtonElement>('.ss-search-palette button.close')!
    expect(close).not.toBeNull()
    expect(close).toHaveAttribute('aria-label', 'Close')
    await fireEvent.click(close)
    await tick()
    expect(getDialog(container).open).toBe(false)
    expect(onclose).toHaveBeenCalledOnce()
  })

  it('closeLabel names the close button', () => {
    const { container } = render(SearchPalette, { ...baseProps(), closeLabel: 'Fechar' })
    expect(container.querySelector('button.close')).toHaveAttribute('aria-label', 'Fechar')
  })

  it('keeps an always-rendered status region that announces counts and no-results', async () => {
    const { container } = render(SearchPalette, baseProps())
    const status = container.querySelector('.ss-search-palette [role="status"]')!
    expect(status).not.toBeNull()
    expect(status).toHaveTextContent('')
    const input = getInput(container)
    await fireEvent.input(input, { target: { value: 'tok' } })
    expect(status).toHaveTextContent('1 result')
    await fireEvent.input(input, { target: { value: 'o' } })
    expect(status).toHaveTextContent(/^\d+ results$/)
    await fireEvent.input(input, { target: { value: 'zzz' } })
    // Same node (not re-mounted), now carrying the no-results text.
    expect(container.querySelector('.ss-search-palette [role="status"]')).toBe(status)
    expect(status).toHaveTextContent('No results')
  })

  it('resultsText customizes the announcement', async () => {
    const { container } = render(SearchPalette, {
      ...baseProps(),
      resultsText: (n: number) => `${n} resultado(s)`,
    })
    await fireEvent.input(getInput(container), { target: { value: 'tok' } })
    expect(container.querySelector('[role="status"]')).toHaveTextContent('1 resultado(s)')
  })

  it('locks page scroll while open and restores it on close', async () => {
    document.documentElement.style.overflow = 'scroll'
    const { container } = render(SearchPalette, baseProps())
    await tick()
    expect(document.documentElement.style.overflow).toBe('hidden')
    getDialog(container).close()
    await tick()
    expect(document.documentElement.style.overflow).toBe('scroll')
  })

  it('does not lock scroll while closed', async () => {
    render(SearchPalette, { items: navItems })
    await tick()
    expect(document.documentElement.style.overflow).toBe('')
  })
})

describe('SearchPalette — open / close reasons (DS-0197)', () => {
  const getDialog = (container: HTMLElement) =>
    container.querySelector<HTMLDialogElement>('dialog.ss-search-palette')!
  const items = [{ id: 'cmd', label: 'Run' }]

  it('reports why it closed: backdrop, close button, selection', async () => {
    for (const [reason, act] of [
      [
        'backdrop',
        async (c: HTMLElement) => {
          await fireEvent.pointerDown(getDialog(c))
          await fireEvent.click(getDialog(c))
        },
      ],
      ['close-button', (c: HTMLElement) => fireEvent.click(c.querySelector('button.close')!)],
      ['select', (c: HTMLElement) => fireEvent.keyDown(getInput(c), { key: 'Enter' })],
      ['select', (c: HTMLElement) => fireEvent.click(getOptions(c)[0])],
    ] as const) {
      const onclose = vi.fn()
      const { container, unmount } = render(SearchPalette, { open: true, items, onclose })
      await act(container)
      await tick()
      expect(onclose).toHaveBeenCalledExactlyOnceWith({ reason })
      unmount()
    }
  })

  it('Esc (native cancel then close) reports "escape"', async () => {
    const onclose = vi.fn()
    const { container } = render(SearchPalette, { open: true, items, onclose })
    const dialog = getDialog(container)
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
    dialog.close()
    await tick()
    expect(onclose).toHaveBeenCalledExactlyOnceWith({ reason: 'escape' })
  })

  it('the shortcut reports "shortcut" in both directions', async () => {
    const onopen = vi.fn()
    const onclose = vi.fn()
    const { container } = render(SearchPalette, { open: false, items, onopen, onclose })
    shortcuts.remap('ss:search-palette', 'ctrl+shift+p')
    await fireEvent.keyDown(window, { key: 'p', ctrlKey: true, shiftKey: true })
    await tick()
    expect(onopen).toHaveBeenCalledExactlyOnceWith({ reason: 'shortcut' })
    await fireEvent.keyDown(getInput(container), { key: 'p', ctrlKey: true, shiftKey: true })
    await tick()
    expect(onclose).toHaveBeenCalledExactlyOnceWith({ reason: 'shortcut' })
    shortcuts.remap('ss:search-palette', null)
  })

  it('a change made by the consumer reports "prop", and a reason never leaks', async () => {
    const onopen = vi.fn()
    const onclose = vi.fn()
    const { container, rerender } = render(SearchPalette, { open: true, items, onopen, onclose })
    await tick()
    expect(onopen).toHaveBeenCalledExactlyOnceWith({ reason: 'prop' })
    await fireEvent.pointerDown(getDialog(container))
    await fireEvent.click(getDialog(container))
    await tick()
    expect(onclose).toHaveBeenLastCalledWith({ reason: 'backdrop' })
    await rerender({ open: true })
    await tick()
    expect(onopen).toHaveBeenLastCalledWith({ reason: 'prop' })
    await rerender({ open: false })
    await tick()
    expect(onclose).toHaveBeenLastCalledWith({ reason: 'prop' })
  })
})
