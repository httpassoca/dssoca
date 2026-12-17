---
id: DS-0213
type: story
title: "Small-text floor at size sm and one label-case convention"
status: backlog
priority: low
tags: [typography, tokens]
depends_on: []
parent: null
epic: null
created: 2026-12-16
updated: 2026-12-16
---

## Description

At size `sm` chrome text drops to 9.5px (Badge `sm`, micro labels), which the detector flags
everywhere. Decide whether `sm` gets a floor. Labels are uppercase-tracked in Table/LogStream but
forced lowercase in MetricTile; pick one convention. Also: `Heading` `accent` reads as a
strikethrough on headings that wrap to two lines, and `_base.scss` sizes `p` but not `li`.

## Acceptance criteria

- [ ] Decisions recorded in DESIGN.md and applied.
- [ ] Documentation updated.
