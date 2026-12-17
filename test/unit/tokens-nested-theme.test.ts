import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// A custom property's var() resolves on the element that declares it. If the
// semantic aliases were declared only on :root/[data-theme='dark'], a nested
// [data-theme='light'] subtree would inherit them already resolved against the
// DARK slots (e.g. --ss-fg-faint at ~2.9:1 on a light surface).
describe('semantic token layer — nested themes', () => {
  const src = readFileSync(resolve(__dirname, '../../src/styles/_tokens.scss'), 'utf8')

  it('declares the shared aliases on light-themed elements too', () => {
    const start = src.indexOf('// Layer B')
    expect(start).toBeGreaterThan(-1)
    const selector = src.slice(start, src.indexOf('{', start))
    expect(selector).toContain(':root')
    expect(selector).toContain("[data-theme='dark']")
    expect(selector).toContain("[data-theme='light']")
    const body = src.slice(src.indexOf('{', start), src.indexOf('\n}', start))
    expect(body).toContain('--ss-fg-faint:')
  })
})
