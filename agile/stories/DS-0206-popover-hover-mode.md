---
id: DS-0206
type: story
title: "Popover hover mode and collision avoidance"
status: done
priority: high
tags: [popover, hover-card, a11y, core]
depends_on: [DS-0197]
parent: null
epic: null
created: 2026-12-02
updated: 2026-12-02
---

## Description

As a product team, I want a hover card from the design system — a panel that shows on hover or
focus without stealing focus, that the pointer can travel onto, and that can hold interactive
content — so we stop hand-rolling one (the passoca tierlist did, and lost the animation).

`openOn="hover"` on `Popover`, decided in `core/popover.ts` (new `peek` and `activate` actions,
`popoverHoverEnter` / `popoverHoverLeave` / `popoverFocusIn`) and shared with `vanilla.js`.
`avoidCollisions` flips and shifts the panel to stay inside the viewport.

## Acceptance Criteria

- [x] Hover (mouse only, after an intent delay) and trigger focus open the panel without moving
      focus; leaving trigger and panel closes it after a grace period; touch tap peeks it.
- [x] A press runs `onactivate` (Svelte) / emits `ss:activate` with `data-ss-activate` (HTML).
- [x] Escape from the panel returns focus to the trigger without re-opening the card.
- [x] Press mode is unchanged; the document gets no listener while closed.
- [x] The panel keeps its open/close animation in both modes; `translate` carries the
      collision shift so it composes with the animation.
- [x] Core, component and vanilla tests; docs page and `CHANGELOG.md` `[Unreleased]` updated.
