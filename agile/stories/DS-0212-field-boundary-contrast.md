---
id: DS-0212
type: story
title: "Decide on 3:1 boundaries for field-like controls"
status: backlog
priority: low
tags: [a11y, tokens]
depends_on: []
parent: null
epic: null
created: 2026-12-16
updated: 2026-12-16
---

## Description

Field borders (`--ss-line`) are ~1.2–1.4:1. WCAG 1.4.11 does not strictly require a boundary on a
labelled field, but low-vision users benefit. Decide system-wide whether field-like controls move
to a ≥3:1 boundary token (e.g. a new `--ss-line-control`). Related contrast leftovers:
`--ss-fg-faint` on `--ss-bg-elev-hover` is 3.98:1 in dark; `Kbd` text on the tooltip surface is
3.89:1.

## Acceptance criteria

- [ ] Decision recorded in DESIGN.md; tokens and components updated if adopted.
- [ ] Documentation updated.
