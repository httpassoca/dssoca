import { describe, it, expect, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { render, fireEvent } from '@testing-library/svelte'
import Sidebar from '$lib/components/Sidebar.svelte'

describe('Sidebar — fills its container height', () => {
  // Layout height can't be measured in jsdom, so lock the fill rule at source:
  // `.ss-side` must stretch to the host's height (min-height: 100%) so the rail
  // border/background span the full screen/column rather than ending at the
  // last item.
  it('stretches .ss-side to the host height via min-height: 100%', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/lib/components/Sidebar.svelte'), 'utf8')
    expect(source).toMatch(/\.ss-side\s*\{[\s\S]*?min-height:\s*100%/)
  })
})

describe('Sidebar — polish (unslop pass)', () => {
  const source = readFileSync(resolve(process.cwd(), 'src/lib/components/Sidebar.svelte'), 'utf8')
  const code = source.replace(/\/\/[^\n]*/g, '')

  it('names the transitioned properties instead of `transition: all`', () => {
    expect(code).not.toMatch(/transition:\s*all\b/)
  })

  it('draws the disclosure caret with the shared Icon chevron (no CSS-border triangle)', () => {
    const { container } = render(Sidebar, {
      groups: [
        {
          section: 's',
          items: [{ id: 'media', label: 'Media', children: [{ id: 'm', label: 'Movies' }] }],
        },
      ],
    })
    const caret = container.querySelector('.item.disclosure .caret')!
    expect(caret).toHaveAttribute('aria-hidden', 'true')
    expect(caret.querySelector('svg.ss-icon')).not.toBeNull()
    expect(code).not.toMatch(/border-top:\s*3px solid transparent/)
  })
})

describe('Sidebar — a closed disclosure is really hidden', () => {
  // jsdom applies no scoped styles, so lock the rule at source: `.sublist` sets
  // `display: flex`, which outranks the UA's `[hidden] { display: none }`. Without
  // restating it, a closed group still renders its children and keeps them tabbable.
  it('restates display: none for .sublist[hidden]', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/lib/components/Sidebar.svelte'), 'utf8')
    expect(source).toMatch(/\.sublist\[hidden\]\s*\{\s*display:\s*none;?\s*\}/)
  })
})

describe('Sidebar', () => {
  it('renders a nav landmark labelled "Sidebar"', () => {
    const { container } = render(Sidebar, {})
    const nav = container.querySelector('nav.ss-side')
    expect(nav).not.toBeNull()
    expect(nav).toHaveAttribute('aria-label', 'Sidebar')
  })

  it('renders the default platform + services sections', () => {
    const { container } = render(Sidebar, {})
    const sections = Array.from(container.querySelectorAll('.section')).map((s) => s.textContent)
    expect(sections).toEqual(['platform', 'services'])
  })

  it('renders each group as a ul/li list tied to its section label', () => {
    const { container } = render(Sidebar, {})
    const lists = container.querySelectorAll('ul.list')
    expect(lists).toHaveLength(2)
    // first list is labelled by the platform section heading
    const section = container.querySelector('.section')!
    expect(lists[0]).toHaveAttribute('aria-labelledby', section.id)
    expect(section.id).toBeTruthy()
    // platform has 3 items
    expect(lists[0].querySelectorAll('li.row')).toHaveLength(3)
  })

  it('renders all default items as labelled entries', () => {
    const { container } = render(Sidebar, {})
    const labels = Array.from(container.querySelectorAll('.item .label')).map((s) => s.textContent)
    expect(labels).toEqual(['Dashboard', 'Auth', 'Caddy', 'Movies', 'Notes', 'Tasks'])
  })

  it('renders an Icon svg inside each item', () => {
    const { container } = render(Sidebar, {})
    const items = container.querySelectorAll('.item')
    items.forEach((item) => expect(item.querySelector('svg')).not.toBeNull())
  })

  it('renders a text-only item when icon is omitted', () => {
    const { container } = render(Sidebar, {
      groups: [{ section: 'plain', items: [{ id: 'p', label: 'Plain' }] }],
    })
    const item = container.querySelector('.item')
    expect(item).toHaveTextContent('Plain')
    expect(item?.querySelector('svg')).toBeNull()
  })

  it('marks the active item (default dashboard) with aria-current=page', () => {
    const { container } = render(Sidebar, {})
    const active = container.querySelector('.item.active')
    expect(active).toHaveTextContent('Dashboard')
    expect(active).toHaveAttribute('aria-current', 'page')
  })

  it('marks a chosen active item', () => {
    const { container } = render(Sidebar, { active: 'movies' })
    expect(container.querySelector('.item.active')).toHaveTextContent('Movies')
  })

  it('renders custom groups when provided', () => {
    const { container } = render(Sidebar, {
      groups: [{ section: 'custom', items: [{ id: 'x', label: 'Xtra', icon: 'grid' }] }],
    })
    expect(container.querySelector('.section')).toHaveTextContent('custom')
    expect(container.querySelector('.item')).toHaveTextContent('Xtra')
  })

  it('renders non-href items as role=button entries', () => {
    const { container } = render(Sidebar, {})
    const items = container.querySelectorAll('.item')
    items.forEach((item) => expect(item).toHaveAttribute('role', 'button'))
  })

  it('calls onSelect with the item id when clicked', async () => {
    const onSelect = vi.fn()
    const { container } = render(Sidebar, { onSelect })
    const items = container.querySelectorAll<HTMLElement>('.item')
    // 4th item is 'movies'
    await fireEvent.click(items[3])
    expect(onSelect).toHaveBeenCalledWith('movies')
  })

  it('calls onSelect on Enter keydown', async () => {
    const onSelect = vi.fn()
    const { container } = render(Sidebar, { onSelect })
    const first = container.querySelector<HTMLElement>('.item')!
    await fireEvent.keyDown(first, { key: 'Enter' })
    expect(onSelect).toHaveBeenCalledWith('dashboard')
  })

  it('adds a warn/err dot class for degraded/down statuses', () => {
    const { container } = render(Sidebar, {
      groups: [
        {
          section: 's',
          items: [
            { id: 'a', label: 'A', icon: 'grid', status: 'deg' },
            { id: 'b', label: 'B', icon: 'grid', status: 'down' },
            { id: 'c', label: 'C', icon: 'grid', status: 'up' },
          ],
        },
      ],
    })
    const items = container.querySelectorAll('.item')
    expect(items[0].querySelector('.dot')).toHaveClass('warn')
    expect(items[1].querySelector('.dot')).toHaveClass('err')
    const upDot = items[2].querySelector('.dot')!
    expect(upDot).not.toHaveClass('warn')
    expect(upDot).not.toHaveClass('err')
  })

  // --- href / real links -------------------------------------------------

  it('renders an anchor with href when item.href is set', () => {
    const { container } = render(Sidebar, {
      groups: [
        { section: 's', items: [{ id: 'docs', label: 'Docs', icon: 'book', href: '/docs' }] },
      ],
    })
    const a = container.querySelector('a.item')
    expect(a).not.toBeNull()
    expect(a).toHaveAttribute('href', '/docs')
    // anchors are not synthetic buttons
    expect(a).not.toHaveAttribute('role', 'button')
  })

  it('renders an external href item as a new-tab link with a glyph and an announcement', () => {
    const { container, getByRole } = render(Sidebar, {
      groups: [
        {
          section: 's',
          items: [
            {
              id: 'ext',
              label: 'Inspirations',
              icon: 'film',
              href: 'https://x.test/',
              external: true,
            },
            { id: 'in', label: 'Docs', href: '/docs' },
          ],
        },
      ],
    })
    const a = getByRole('link', { name: /Inspirations \(opens in a new tab\)/ })
    expect(a).toHaveAttribute('href', 'https://x.test/')
    expect(a).toHaveAttribute('target', '_blank')
    expect(a).toHaveAttribute('rel', 'noopener noreferrer')
    expect(a.querySelector('.ext svg.ss-icon')).not.toBeNull()
    expect(a.querySelector('.ext')).toHaveAttribute('aria-hidden', 'true')
    // Same-site links are untouched.
    const local = container.querySelector('a[href="/docs"]')!
    expect(local).not.toHaveAttribute('target')
    expect(local.querySelector('.ext')).toBeNull()
  })

  it('folds "opens in a new tab" into the collapsed accessible name of an external item', () => {
    const { getByRole } = render(Sidebar, {
      collapsed: true,
      groups: [
        {
          section: 's',
          items: [
            {
              id: 'ext',
              label: 'Inspirations',
              icon: 'film',
              href: 'https://x.test/',
              external: true,
            },
          ],
        },
      ],
    })
    expect(getByRole('link', { name: 'Inspirations, opens in a new tab' })).toBeInTheDocument()
  })

  it('marks an active href item with aria-current=page', () => {
    const { container } = render(Sidebar, {
      active: 'docs',
      groups: [
        { section: 's', items: [{ id: 'docs', label: 'Docs', icon: 'book', href: '/docs' }] },
      ],
    })
    expect(container.querySelector('a.item.active')).toHaveAttribute('aria-current', 'page')
  })

  it('still forwards onSelect when an href item is clicked (SPA fallback)', async () => {
    const onSelect = vi.fn()
    const { container } = render(Sidebar, {
      onSelect,
      groups: [
        { section: 's', items: [{ id: 'docs', label: 'Docs', icon: 'book', href: '/docs' }] },
      ],
    })
    const a = container.querySelector<HTMLElement>('a.item')!
    // jsdom doesn't navigate; just confirm the handler fires
    a.addEventListener('click', (e) => e.preventDefault())
    await fireEvent.click(a)
    expect(onSelect).toHaveBeenCalledWith('docs')
  })

  // --- collapsed rail ----------------------------------------------------

  it('sets data-collapsed and exposes the label via aria-label when collapsed', () => {
    const { container } = render(Sidebar, {
      collapsed: true,
      groups: [
        {
          section: 's',
          items: [{ id: 'dashboard', label: 'Dashboard', icon: 'grid', status: 'up' }],
        },
      ],
    })
    expect(container.querySelector('nav.ss-side')).toHaveAttribute('data-collapsed')
    const item = container.querySelector('.item')!
    expect(item).toHaveAttribute('aria-label', 'Dashboard')
  })

  it('omits the aria-label when not collapsed', () => {
    const { container } = render(Sidebar, {
      groups: [{ section: 's', items: [{ id: 'dashboard', label: 'Dashboard', icon: 'grid' }] }],
    })
    expect(container.querySelector('.item')).not.toHaveAttribute('aria-label')
  })

  it('folds degraded status + badge into the collapsed accessible name', () => {
    const { container } = render(Sidebar, {
      collapsed: true,
      groups: [
        {
          section: 's',
          items: [{ id: 'auth', label: 'Auth', icon: 'user', status: 'deg', badge: 3 }],
        },
      ],
    })
    expect(container.querySelector('.item')).toHaveAttribute('aria-label', 'Auth, degraded, 3')
  })

  it('renders a collapse toggle and fires onToggleCollapsed', async () => {
    const onToggleCollapsed = vi.fn()
    const { getByRole } = render(Sidebar, { onToggleCollapsed })
    const toggle = getByRole('button', { name: 'Sidebar' })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await fireEvent.click(toggle)
    expect(onToggleCollapsed).toHaveBeenCalledWith(true)
  })

  // Front-End Checklist (DS-0181): a state-dependent label plus aria-pressed read as
  // "Collapse sidebar, pressed". The name stays static and the state is aria-expanded.
  it('keeps the toggle name static and exposes state via aria-expanded, not aria-pressed', () => {
    const onToggleCollapsed = vi.fn()
    const { getByRole } = render(Sidebar, { onToggleCollapsed, collapsed: true })
    const toggle = getByRole('button', { name: 'Sidebar' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).not.toHaveAttribute('aria-pressed')
  })

  it('omits the toggle when no onToggleCollapsed handler is provided', () => {
    const { container } = render(Sidebar, {})
    expect(container.querySelector('.rail-toggle')).toBeNull()
  })

  // --- badges ------------------------------------------------------------

  it('renders a badge and includes its count in the accessible name', () => {
    const { container } = render(Sidebar, {
      collapsed: true,
      groups: [{ section: 's', items: [{ id: 'logs', label: 'Logs', icon: 'logs', badge: 12 }] }],
    })
    const badge = container.querySelector('.badge')
    expect(badge).toHaveTextContent('12')
    expect(container.querySelector('.item')).toHaveAttribute('aria-label', 'Logs, 12')
  })

  it('does not render a badge when absent', () => {
    const { container } = render(Sidebar, {
      groups: [{ section: 's', items: [{ id: 'logs', label: 'Logs', icon: 'logs' }] }],
    })
    expect(container.querySelector('.badge')).toBeNull()
  })

  // --- nested / disclosure ----------------------------------------------

  it('renders a disclosure button + nested ul controlled by aria-controls', () => {
    const { container } = render(Sidebar, {
      groups: [
        {
          section: 's',
          items: [
            {
              id: 'media',
              label: 'Media',
              icon: 'film',
              children: [{ id: 'movies', label: 'Movies', icon: 'film' }],
            },
          ],
        },
      ],
    })
    const toggle = container.querySelector('.item.disclosure')!
    expect(toggle).toHaveAttribute('aria-expanded')
    const controls = toggle.getAttribute('aria-controls')!
    const sublist = container.querySelector(`#${controls}`)!
    expect(sublist.tagName.toLowerCase()).toBe('ul')
    expect(sublist).toHaveClass('sublist')
  })

  it('collapses children by default and toggles open on click', async () => {
    const { container } = render(Sidebar, {
      groups: [
        {
          section: 's',
          items: [
            {
              id: 'media',
              label: 'Media',
              icon: 'film',
              children: [{ id: 'movies', label: 'Movies', icon: 'film' }],
            },
          ],
        },
      ],
    })
    const toggle = container.querySelector<HTMLElement>('.item.disclosure')!
    const sublist = container.querySelector('ul.sublist')!
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(sublist).toHaveAttribute('hidden')
    await fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(sublist).not.toHaveAttribute('hidden')
  })

  it('auto-expands a disclosure when a descendant is active', () => {
    const { container } = render(Sidebar, {
      active: 'movies',
      groups: [
        {
          section: 's',
          items: [
            {
              id: 'media',
              label: 'Media',
              icon: 'film',
              children: [{ id: 'movies', label: 'Movies', icon: 'film' }],
            },
          ],
        },
      ],
    })
    const toggle = container.querySelector('.item.disclosure')!
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(toggle).toHaveClass('active')
    expect(container.querySelector('ul.sublist')).not.toHaveAttribute('hidden')
  })

  it('fires onSelect for a nested non-href child', async () => {
    const onSelect = vi.fn()
    const { container } = render(Sidebar, {
      active: 'media',
      onSelect,
      groups: [
        {
          section: 's',
          items: [
            {
              id: 'media',
              label: 'Media',
              icon: 'film',
              children: [{ id: 'movies', label: 'Movies', icon: 'film' }],
            },
          ],
        },
      ],
    })
    // open the disclosure, then click the child
    await fireEvent.click(container.querySelector<HTMLElement>('.item.disclosure')!)
    const child = container.querySelector<HTMLElement>('.item.child')!
    await fireEvent.click(child)
    expect(onSelect).toHaveBeenCalledWith('movies')
  })

  it('renders a nested child as an anchor when it has an href', () => {
    const { container } = render(Sidebar, {
      groups: [
        {
          section: 's',
          items: [
            {
              id: 'media',
              label: 'Media',
              icon: 'film',
              children: [{ id: 'movies', label: 'Movies', icon: 'film', href: '/movies' }],
            },
          ],
        },
      ],
    })
    const child = container.querySelector('a.item.child')
    expect(child).toHaveAttribute('href', '/movies')
  })
})

describe('Sidebar — Front-End Checklist fixes (DS-0181)', () => {
  const STATUS_GROUPS = [
    {
      section: 's',
      items: [
        { id: 'a', label: 'Alpha', icon: 'grid' as const, status: 'up' as const },
        { id: 'b', label: 'Beta', icon: 'grid' as const, status: 'deg' as const },
        { id: 'c', label: 'Gamma', href: '/c', status: 'down' as const },
        {
          id: 'd',
          label: 'Delta',
          status: 'deg' as const,
          children: [
            { id: 'd1', label: 'Delta one', status: 'down' as const },
            { id: 'd2', label: 'Delta two', href: '/d2', status: 'deg' as const },
          ],
        },
      ],
    },
  ]

  it('announces degraded/down status in the expanded rail, not only via the coloured dot', () => {
    const { getByRole } = render(Sidebar, { groups: STATUS_GROUPS, active: 'd1' })
    expect(getByRole('button', { name: /^Beta\s*, degraded$/ })).toBeInTheDocument()
    expect(getByRole('link', { name: /^Gamma\s*, down$/ })).toBeInTheDocument()
    expect(getByRole('button', { name: /^Delta\s*, degraded$/ })).toBeInTheDocument()
    expect(getByRole('button', { name: /^Delta one\s*, down$/ })).toBeInTheDocument()
    expect(getByRole('link', { name: /^Delta two\s*, degraded$/ })).toBeInTheDocument()
    // 'up' is the healthy default and adds no word.
    expect(getByRole('button', { name: 'Alpha' })).toBeInTheDocument()
  })

  it('keeps section and sub-panel ids unique across two Sidebars on one page', () => {
    const groups = [
      {
        section: 'sec',
        items: [{ id: 'media', label: 'Media', children: [{ id: 'm', label: 'M' }] }],
      },
    ]
    const a = render(Sidebar, { groups })
    const b = render(Sidebar, { groups })
    const ids = [a.container, b.container].flatMap((c) =>
      Array.from(c.querySelectorAll('[id]')).map((el) => el.id),
    )
    expect(ids).toHaveLength(4)
    expect(new Set(ids).size).toBe(ids.length)
    // References still resolve inside each instance.
    for (const c of [a.container, b.container]) {
      const list = c.querySelector('ul.list')!
      expect(c.querySelector(`#${CSS.escape(list.getAttribute('aria-labelledby')!)}`)).toHaveClass(
        'section',
      )
      const disc = c.querySelector('.disclosure')!
      expect(c.querySelector(`#${CSS.escape(disc.getAttribute('aria-controls')!)}`)).toHaveClass(
        'sublist',
      )
    }
  })

  it('uses logical (RTL-safe) properties instead of physical left/right', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/lib/components/Sidebar.svelte'), 'utf8')
    const style = source.slice(source.indexOf('<style'))
    expect(style).not.toMatch(/(margin|padding|border)-(left|right)\b/)
    expect(style).not.toMatch(/text-align:\s*(left|right)/)
    expect(style).toMatch(/border-inline-end:\s*1px solid var\(--ss-line\)/)
    // The closed caret points inline-end: it turns the other way under RTL.
    expect(style).toMatch(/\.caret\s*\{[\s\S]*?&:dir\(rtl\)\s*\{\s*transform:\s*rotate\(90deg\)/)
  })
})
