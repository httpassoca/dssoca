// CSS contracts for the form & input controls that jsdom can't see (it does not apply
// Svelte's scoped <style> cascade): focus that survives forced-colours mode and invalid
// state, the date picker glyph's contrast, the switch track edge, and motion hygiene.
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { compileString } from 'sass'

function css(name: string): string {
  const src = readFileSync(resolve(process.cwd(), `src/lib/components/${name}.svelte`), 'utf8')
  const scss = src.slice(src.indexOf('<style lang="scss">') + 19, src.lastIndexOf('</style>'))
  return compileString(scss, { syntax: 'scss', style: 'expanded' }).css
}

/** Every compiled rule as `selector { body }`, whose selector matches `re`. */
function rules(source: string, re: RegExp): string[] {
  return source
    .split('}')
    .map((r) => r.trim())
    .filter((r) => {
      const sel = r.slice(0, r.indexOf('{')).trim()
      return re.test(sel)
    })
}

const FIELDS = ['Input', 'DateField', 'NumberField', 'Select', 'Textarea']

describe.each(FIELDS)('%s field wrapper', (name) => {
  const compiled = css(name)

  it('draws a solid --ss-primary band on focus, not only the soft wash', () => {
    const [focus] = rules(compiled, /(?<!\.invalid )\.control:focus-within$/)
    expect(focus).toMatch(/box-shadow:\s*0 0 0 1px var\(--ss-primary\)/)
  })

  it('adds a solid band when an invalid field takes focus (its border is already red)', () => {
    const [focus] = rules(compiled, /\.invalid \.control:focus-within$/)
    expect(focus).toMatch(/box-shadow:\s*0 0 0 1px var\(--ss-red\)/)
  })

  it('keeps a transparent outline on focus so forced-colours mode still shows a ring', () => {
    const [focus] = rules(compiled, /(?<!\.invalid )\.control:focus-within$/)
    expect(focus).toMatch(/outline:\s*2px solid transparent/)
  })

  it('firms up the hairline on hover', () => {
    const [hover] = rules(compiled, /\.control:hover/)
    expect(hover).toMatch(/border-color:\s*var\(--ss-line-strong\)/)
  })

  it('never sets placeholders in italic', () => {
    expect(compiled).not.toMatch(/font-style:\s*italic/)
  })
})

describe('DateField picker glyph', () => {
  it('does not invert the glyph against the theme colour-scheme (it fell to ~1.6:1)', () => {
    const [glyph] = rules(css('DateField'), /\.field::-webkit-calendar-picker-indicator$/)
    expect(glyph).not.toMatch(/invert\(/)
    expect(glyph).toMatch(/filter:\s*var\(--ss-datefield-indicator-filter,\s*none\)/)
  })
})

describe('Switch track', () => {
  it('outlines the track in --ss-fg-faint (≥3:1) so the thumb position reads', () => {
    const [track] = rules(css('Switch'), /\.ss-switch \.track$/)
    expect(track).toMatch(/border:\s*1px solid var\(--ss-fg-faint\)/)
  })
})

describe('SegmentedControl focus', () => {
  it('keeps a forced-colours outline next to the inset box-shadow ring', () => {
    const [focus] = rules(css('SegmentedControl'), /\.segment:focus-visible$/)
    expect(focus).toMatch(/outline:\s*2px solid transparent/)
    expect(focus).not.toMatch(/outline:\s*none/)
  })
})

describe('RadioGroup legend', () => {
  it('uses the same micro-label as the field labels', () => {
    const [legend] = rules(css('RadioGroup'), /\.legend$/)
    expect(legend).toMatch(/font-family:\s*var\(--ss-font-mono\)/)
    expect(legend).toMatch(/text-transform:\s*uppercase/)
  })
})

describe('Button motion', () => {
  it('names its transitioned properties instead of `transition: all`', () => {
    expect(css('Button')).not.toMatch(/transition:\s*all\b/)
  })
})

describe('FileDrop file row under RTL', () => {
  it('lets the size set its own direction so "2 B" never prints as "B 2"', () => {
    const [bytes] = rules(css('FileDrop'), /\.file \.bytes$/)
    expect(bytes).toMatch(/unicode-bidi:\s*plaintext/)
  })
})
