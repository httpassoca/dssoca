---
id: DS-0207
type: story
title: "TierList: native image drag cancels the pointer drag"
status: done
priority: high
tags: [tierlist, bug, pointer]
depends_on: []
parent: null
epic: null
created: 2026-12-02
updated: 2026-12-02
---

## Description

As someone ranking posters, I want a mouse drag to move the tile. With an `<img>` in the tile,
the browser started its native image drag, fired `pointercancel` and aborted the drag, so tiles
could only be moved with the keyboard. Found in production on the passoca tierlist.

## Acceptance Criteria

- [x] Tiles cancel `dragstart` (component and `vanilla.js`).
- [x] Tile media (`img`, `svg`, `video`) has `pointer-events: none` and `-webkit-user-drag: none`.
- [x] Regression tests on both paths; verified with real mouse events in headless Chromium.
