---
id: DS-0210
type: story
title: "Empty defaults for Topbar, Sidebar and BottomNav"
status: backlog
priority: low
tags: [api, a11y]
depends_on: []
parent: null
epic: null
created: 2026-12-16
updated: 2026-12-16
---

## Description

A bare `Topbar` shows made-up telemetry (`stats` cpu 62%, `services` 6/7 up, a default `user`
and `tabs`); `Sidebar` ships `DEFAULT_GROUPS` with fake statuses and `BottomNav` ships
`DEFAULT_ITEMS`. This breaks the "no made-up default data" rule. Changing it is a breaking API
change (tests pin the defaults), so it needs a decision and a minor bump.

## Acceptance criteria

- [ ] Decide: empty defaults (breaking) or keep + document as demo data.
- [ ] Documentation updated.
