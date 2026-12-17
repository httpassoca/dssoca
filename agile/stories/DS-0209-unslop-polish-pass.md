---
id: DS-0209
type: story
title: "Unslop/impeccable polish pass across the whole system"
status: done
priority: high
tags: [a11y, polish, docs, inspirations]
depends_on: []
parent: null
epic: null
created: 2026-12-16
updated: 2026-12-17
---

## Description

As the owner, I want every part of dssoca (components, tokens, docs site, inspirations, Storybook
shell, agile board) to hold up to a design and accessibility audit, so it reads as a designed
system rather than a generated one. Ran the unslop skill (slop checklist, impeccable detector,
heuristic critique, technical audit) per part in polish mode, keeping the DESIGN.md brand.

## Acceptance criteria

- [x] Every P0/P1 finding fixed; P2/P3 fixed where safe, the rest filed as follow-ups
      (DS-0210 – DS-0214).
- [x] Light-theme contrast: Badge brand/info, LogStream, TierList, Image caption, BottomNav,
      code syntax tokens; nested light subtrees resolve their own aliases.
- [x] Focus visible in forced-colours mode for fields and SegmentedControl.
- [x] No horizontal scroll at 390px on the docs site or any inspirations page.
- [x] Agile board: keyboard/screen-reader usable, light theme, phone layout.
- [x] Documentation updated (component-docs, docs/tokens.md, DESIGN.md house rules, CHANGELOG).

## Notes

- `pnpm lint` / `format:check` / `check` / `test` / `docs:test` / `pack` / `build-storybook` green.
- Follow-up (2026-12-17): docs running text fills the column (no 80ch measure); private
  project names and hosts removed from docs, stories and sample defaults (pinned by
  `documentation/test/branding.test.ts`).
- Process (2026-12-17): the pass is now a standing rule — root `CLAUDE.md` → _Unslop is a RULE_
  and `documentation/CLAUDE.md` require an unslop/impeccable pass (polish mode, direction from
  DESIGN.md) on every implementation that renders something.
