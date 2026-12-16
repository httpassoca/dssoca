import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { overflowsInline, syncScrollFocus } from '../src/lib/scroll-focus'

// Just enough of an HTMLElement for syncScrollFocus (node env, no DOM).
function fakeEl(scrollWidth: number, clientWidth: number, attrs: Record<string, string> = {}) {
  const a = { ...attrs }
  return {
    scrollWidth,
    clientWidth,
    dataset: {} as Record<string, string | undefined>,
    hasAttribute: (n: string) => n in a,
    getAttribute: (n: string) => a[n] ?? null,
    setAttribute: (n: string, v: string) => void (a[n] = v),
    removeAttribute: (n: string) => void delete a[n],
  }
}
type El = Parameters<typeof syncScrollFocus>[0]

describe('scroll-focus', () => {
  it('detects inline overflow (with a 1px rounding allowance)', () => {
    expect(overflowsInline({ scrollWidth: 800, clientWidth: 400 })).toBe(true)
    expect(overflowsInline({ scrollWidth: 401, clientWidth: 400 })).toBe(false)
    expect(overflowsInline({ scrollWidth: 300, clientWidth: 400 })).toBe(false)
  })

  it('adds a tab stop only to a box that scrolls, and removes it when it no longer does', () => {
    const el = fakeEl(800, 400)
    syncScrollFocus(el as unknown as El)
    expect(el.getAttribute('tabindex')).toBe('0')
    el.scrollWidth = 300
    syncScrollFocus(el as unknown as El)
    expect(el.hasAttribute('tabindex')).toBe(false)
  })

  it('never touches an author-set tabindex', () => {
    const el = fakeEl(800, 400, { tabindex: '-1' })
    syncScrollFocus(el as unknown as El)
    expect(el.getAttribute('tabindex')).toBe('-1')
    el.scrollWidth = 300
    syncScrollFocus(el as unknown as El)
    expect(el.getAttribute('tabindex')).toBe('-1')
  })

  it('leaves a box that fits alone', () => {
    const el = fakeEl(300, 400)
    syncScrollFocus(el as unknown as El)
    expect(el.hasAttribute('tabindex')).toBe(false)
  })
})

// Every Markdown guide names its tab: the Prose layout turns the frontmatter
// `title` into <title> (an .svx page has no <svelte:head> of its own).
describe('guide pages', () => {
  const routes = fileURLToPath(new URL('../src/routes', import.meta.url))
  const pages = readdirSync(routes)
    .map((d) => `${routes}/${d}/+page.svx`)
    .filter((p) => existsSync(p))

  it('finds the .svx guides', () => {
    expect(pages.length).toBeGreaterThan(5)
  })
  it.each(pages)('%s has a title and description in its frontmatter', (p) => {
    const fm = readFileSync(p, 'utf8').match(/^---\n([\s\S]*?)\n---/)
    expect(fm, 'frontmatter block').not.toBeNull()
    expect(fm![1]).toMatch(/^title: .+/m)
    expect(fm![1]).toMatch(/^description: .+/m)
  })
})
