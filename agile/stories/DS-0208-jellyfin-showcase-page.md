---
id: DS-0208
type: story
title: "Docs: Jellyfin page showing the jellyssoca theme"
status: done
priority: low
tags: [docs, showcase]
depends_on: []
parent: null
epic: null
created: 2026-12-15
updated: 2026-12-15
---

## Description

As someone deciding whether dssoca fits a product that is not a dashboard, I want to see it
applied to a real app. jellyssoca themes Jellyfin with dssoca (Custom CSS plus a shell built on
the vanilla path); the docs had no page for it.

## Acceptance criteria

- [x] `/jellyfin` guide page under Explore: what the theme is, the theme/shell split, and
      screenshots (home, library, title page, TV, phone, sign-in).
- [x] Screenshots served from `documentation/static/jellyfin/`, with alt text and dimensions.
- [x] NAV entry with icon and keywords; `test/docs.config.test.ts` membership updated.
- [x] Documentation updated (this is the docs change).

## Notes

- Screenshots taken from a throwaway local Jellyfin with public-domain and Blender open films.
