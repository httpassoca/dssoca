---
id: DS-0211
type: story
title: "A built-in close icon replaces the × glyphs"
status: backlog
priority: low
tags: [icons, vanilla]
depends_on: []
parent: null
epic: null
created: 2026-12-16
updated: 2026-12-16
---

## Description

`Modal`, `Toaster`, `SearchPalette`, `Input`, `FileDrop` and `Image` draw close/kind marks as text
glyphs (×, ✓, ✕, ⊘, i). Add `x` (and friends) to `BUILTIN_PATHS` and render them via `Icon`,
including vanilla `toast.ts` and the inspirations pages that hand-write close buttons. Also make
the `ServiceCard` "▸ open" cue an `Icon` that mirrors under RTL.

## Acceptance criteria

- [ ] Icons added and used everywhere; vanilla + inspirations mirrored.
- [ ] Documentation updated.
