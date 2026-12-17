---
id: DS-0214
type: story
title: "Vanilla tooltip collision handling; Sidebar icons follow the size axis"
status: backlog
priority: low
tags: [vanilla, a11y]
depends_on: []
parent: null
epic: null
created: 2026-12-16
updated: 2026-12-16
---

## Description

The vanilla tooltip has no collision engine (Popover has one since 0.22.0); a tip near the edge
can still overhang the viewport. Sidebar icons are fixed at 13px and ignore the size axis.

## Acceptance criteria

- [ ] Vanilla tooltip flips/shifts like Popover.
- [ ] Sidebar icons resolve size from the axis.
- [ ] Documentation updated.
