import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'

// `pnpm docs:test` runs with cwd = documentation/, so paths are relative to it.
const read = (p: string) => readFileSync(resolve(process.cwd(), p), 'utf8')

// Every file that renders docs chrome (shell, landing, keyboard layer — DS-0147).
const CHROME = [
  'src/app.html',
  'src/routes/+layout.svelte',
  'src/routes/+page.svelte',
  'src/lib/search.ts',
  'src/lib/axes.svelte.ts',
  'src/lib/shortcut-persistence.ts',
  'src/lib/components/ThemeControls.svelte',
]

describe('branding — no personal-name logo references', () => {
  it('chrome references the dssoca-logo, never passoca-logo', () => {
    for (const f of CHROME) {
      expect(read(f), f).not.toContain('passoca-logo')
    }
  })

  it('the dssoca-logo.svg asset exists', () => {
    expect(() => read('static/dssoca-logo.svg')).not.toThrow()
  })

  it('docs chrome carries no personal name (passoca / rafael)', () => {
    for (const f of CHROME) {
      const s = read(f)
      // `httpassoca` (GitHub URL) and `dssoca` (the brand) are intentionally kept.
      const personal = s.replace(/httpassoca/g, '').replace(/dssoca/gi, '')
      expect(personal, `${f}: passoca`).not.toMatch(/passoca/i)
      expect(s, `${f}: rafael`).not.toMatch(/rafael/i)
    }
  })
})

// Every file whose text can reach a docs page: the docs sources, the root token/theme guides, and
// the Storybook stories the component pages embed. The frozen `component-changelog/` history keeps
// its factual `hub-` → `ss-` class-rename notes, so it is excluded.
const walk = (dir: string): string[] =>
  readdirSync(resolve(process.cwd(), dir), { withFileTypes: true }).flatMap((d) => {
    const p = `${dir}/${d.name}`
    if (d.isDirectory()) return d.name === 'component-changelog' ? [] : walk(p)
    return /\.(svelte|svx|ts|js|md|mdx|css|scss|html|json)$/.test(d.name) ? [p] : []
  })
const CONTENT = [
  ...walk('src'),
  ...walk('../src/stories'),
  '../docs/tokens.md',
  '../docs/themes.md',
]

describe('branding — no personal projects or hosts in docs content', () => {
  it('names no private project, host or homelab', () => {
    for (const f of CONTENT) {
      const s = read(f)
        .replace(/httpassoca/g, '')
        .replace(/dssoca/gi, '')
      expect(s, `${f}`).not.toMatch(/hubssoca|geossoca|homelab|\.home\b|passoca/i)
    }
  })

  it('running text is not capped to a narrow measure', () => {
    for (const f of CONTENT.filter((p) => p.endsWith('.svelte') || p.endsWith('.svx'))) {
      expect(read(f), f).not.toMatch(/max-(?:inline-size|width):\s*\d+ch/)
    }
  })
})
