<script lang="ts">
  import '@dssoca/styles/theme.scss'
  import '$lib/styles/code.css'
  import { onMount, untrack } from 'svelte'
  import { browser } from '$app/environment'
  import { page } from '$app/state'
  import { afterNavigate, goto } from '$app/navigation'
  import {
    Sidebar,
    Icon,
    Topbar,
    SearchPalette,
    ShortcutsHelp,
    Toaster,
    shortcuts,
    toast,
  } from 'dssoca'
  import { NAV } from '$lib/docs.config'
  import { buildSearchItems, GITHUB_URL, INSTALL_COMMAND, type DocsSearchItem } from '$lib/search'
  import { axes } from '$lib/axes.svelte'
  import { restoreShortcutOverrides, saveShortcutOverrides } from '$lib/shortcut-persistence'
  import ThemeControls from '$lib/components/ThemeControls.svelte'

  let { children } = $props()

  // Map the docs nav into the dssoca Sidebar's group shape — the item `id` is
  // the route, so `active` / `onSelect` drive real navigation (dogfooding). The
  // Sidebar renders `section` as the group heading, so it gets the human label
  // (DS-0156), never the stable key.
  const groups = NAV.map((g) => ({
    section: g.label,
    items: g.items.map((it) => ({
      id: it.href,
      label: it.label,
      icon: it.icon as never,
      // External entries (Inspirations) are real new-tab anchors; the rest stay SPA buttons.
      ...(it.external ? { href: it.href, external: true } : {}),
    })),
  }))

  // Normalise trailing slash so the active item matches (trailingSlash: always).
  const current = $derived(page.url.pathname.replace(/\/$/, '') || '/')

  // The landing route ('/') is a full-screen branded hero — render it WITHOUT the
  // docs shell (no top bar / sidebar). The palette + shortcuts below still work there.
  const isLanding = $derived(current === '/')

  // Narrow screens: the nav collapses behind a disclosure button above the
  // content (otherwise ~60 links stack before the page). Wide screens ignore
  // `navOpen` — the CSS always shows the sidebar there. Any navigation closes it.
  let navOpen = $state(false)
  const currentLabel = $derived(
    NAV.flatMap((g) => g.items).find((it) => it.href === current)?.label ?? 'Pages',
  )
  afterNavigate(() => (navOpen = false))

  function navigate(id: string) {
    // External items navigate through their own anchor (goto rejects absolute URLs).
    if (/^https?:\/\//.test(id)) return
    goto(id)
  }

  // --- keyboard: site search + shortcuts (DS-0147) ---------------------------
  // The site dogfoods the library's own keyboard layer: Topbar owns mod+k and
  // opens the SearchPalette (so the palette's built-in mod+k is off on shell
  // routes — the landing has no Topbar, so there the palette registers it
  // itself); ShortcutsHelp lists everything the registry holds and is
  // editable, with overrides persisted in localStorage.
  const searchItems = buildSearchItems()
  let paletteOpen = $state(false)
  let helpOpen = $state(false)

  function runAction(item: DocsSearchItem): boolean | void {
    if (item.url) {
      window.open(item.url, '_blank', 'noopener,noreferrer')
      return
    }
    switch (item.action) {
      case 'toggle-theme':
        axes.nextTheme()
        break
      case 'cycle-size':
        axes.nextSize()
        break
      case 'open-help':
        helpOpen = true
        break
      case 'copy-install':
        navigator.clipboard
          ?.writeText(INSTALL_COMMAND)
          .then(() => toast.success(`Copied "${INSTALL_COMMAND}"`))
          .catch(() => toast.error('Clipboard unavailable'))
        break
    }
    // `href` items navigate through their own anchor; nothing to do here.
  }

  onMount(() => {
    axes.sync()
    const disposers = [
      shortcuts.add({
        id: 'docs:search',
        label: 'Open search',
        keys: '/',
        group: 'General',
        onPress: () => (paletteOpen = true),
      }),
      shortcuts.add({
        id: 'docs:toggle-theme',
        label: 'Toggle theme (dark / light)',
        keys: 'shift+d',
        group: 'Appearance',
        onPress: () => axes.nextTheme(),
      }),
      shortcuts.add({
        id: 'docs:cycle-size',
        label: 'Cycle size (sm / md / lg)',
        keys: 'shift+s',
        group: 'Appearance',
        onPress: () => axes.nextSize(),
      }),
    ]
    return () => disposers.forEach((d) => d())
  })

  // Persist after any change the editable overlay makes (remap, per-id toggle,
  // the global switches) — `items` is derived from those, so reading it here
  // tracks all of them. The first run restores instead of saving: restoring
  // anywhere else (e.g. onMount) races this effect, which would clobber the
  // stored snapshot with the empty default before it was read. Overrides for
  // ids registered later are kept pending by the registry, so order vs. the
  // `shortcuts.add` calls above does not matter.
  let restored = false
  $effect(() => {
    if (!browser) return
    void shortcuts.items
    void shortcuts.characterKeys
    void shortcuts.enabled
    if (!restored) {
      restored = true
      untrack(() => restoreShortcutOverrides())
      return
    }
    saveShortcutOverrides()
  })
</script>

{#snippet brand()}
  <a class="brand" href="/">
    <img class="logo" src="/dssoca-logo.svg" alt="" width="22" height="22" />
    <span class="name">dssoca</span>
    <span class="tag">docs</span>
  </a>
{/snippet}

{#snippet tools()}
  <div class="tools">
    <ThemeControls />
    <a class="ext" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
      <Icon name="github" px={16} decorative />
      <span class="ext-label">GitHub</span>
      <span class="sr">(opens in a new tab)</span>
    </a>
  </div>
{/snippet}

{#if isLanding}
  {@render children?.()}
{:else}
  <div class="docs">
    <Topbar
      {brand}
      userMenu={tools}
      tabs={[]}
      stats={[]}
      services={false}
      clock={false}
      skipTarget="#main"
      onCommand={() => (paletteOpen = true)}
    />

    <div class="body">
      <nav class="nav" aria-label="Documentation">
        <button
          type="button"
          class="nav-toggle"
          aria-expanded={navOpen}
          aria-controls="docs-nav"
          onclick={() => (navOpen = !navOpen)}
        >
          <span class="nav-toggle-label">Menu</span>
          <span class="nav-toggle-current">{currentLabel}</span>
          <span class="nav-toggle-icon" class:open={navOpen}>
            <Icon name="chevron" px={16} decorative />
          </span>
        </button>
        <div id="docs-nav" class="nav-panel" class:open={navOpen}>
          <Sidebar active={current} {groups} onSelect={navigate} />
          <!-- Phones: the top bar has no room for the GitHub link, so it moves here. -->
          <a class="panel-ext" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
            <Icon name="github" px={16} decorative />
            <span>GitHub</span>
            <span class="sr">(opens in a new tab)</span>
          </a>
        </div>
      </nav>
      <main id="main" class="main" tabindex="-1">
        {@render children?.()}
      </main>
    </div>
  </div>
{/if}

<!-- Mounted on every route (landing included) so mod+k / "/" / "?" work anywhere. -->
<SearchPalette
  bind:open={paletteOpen}
  items={searchItems}
  shortcut={isLanding ? 'mod+k' : false}
  placeholder="Search pages, components, actions…"
  aria-label="Search the docs"
  onselect={runAction}
/>
<ShortcutsHelp bind:open={helpOpen} editable groupOrder={['Appearance']} />
<Toaster />

<style lang="scss">
  // Docs-only polish: flipping the theme (data-theme) or size (data-size-variant)
  // eases instead of snapping. Token values change → these properties
  // recompute → they animate. No !important, so a component's own hover/focus
  // transitions still win where they set one.
  //
  // The colour crossfade stays on for everyone (a ~250ms fade, no movement —
  // the tokens' zeroed --ss-dur-* under "reduce motion" would make it snap).
  // The size-driven box metrics (padding, gap, font-size) move content around,
  // so they only animate when the reader has not asked for reduced motion.
  :global(html),
  :global(html *),
  :global(html *::before),
  :global(html *::after) {
    transition:
      background-color 0.25s ease,
      color 0.25s ease,
      border-color 0.25s ease,
      outline-color 0.25s ease,
      fill 0.25s ease,
      stroke 0.25s ease;
  }
  @media (prefers-reduced-motion: no-preference) {
    :global(html),
    :global(html *),
    :global(html *::before),
    :global(html *::after) {
      transition:
        background-color 0.25s ease,
        color 0.25s ease,
        border-color 0.25s ease,
        outline-color 0.25s ease,
        fill 0.25s ease,
        stroke 0.25s ease,
        padding 0.25s ease,
        gap 0.25s ease,
        font-size 0.25s ease;
    }
  }

  .docs {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    background: var(--ss-bg);
    color: var(--ss-fg);
  }
  // Rendered inside the dssoca Topbar's `brand` / `userMenu` slots.
  .brand {
    display: inline-flex;
    align-items: center;
    gap: var(--ss-s-2);
    text-decoration: none;

    // Chrome, not a prose link: cancel theme.css's animated `a::before` underline.
    &::before {
      content: none;
    }
    .logo {
      display: block;
    }
    .name {
      font-family: var(--ss-font-display);
      font-size: var(--ss-ui-lg);
      color: var(--ss-fg-shine);
      letter-spacing: 0.02em;
    }
    .tag {
      font-family: var(--ss-font-mono);
      font-size: var(--ss-ui-xs);
      color: var(--ss-fg-faint);
      text-transform: uppercase;
      letter-spacing: 0.12em;
    }
  }
  .tools {
    display: inline-flex;
    align-items: center;
    gap: var(--ss-gap);
  }
  .ext {
    display: inline-flex;
    justify-content: center;
    min-inline-size: var(--ss-s-6);
    align-items: center;
    gap: var(--ss-s-2);
    min-block-size: var(--ss-s-6);
    font-family: var(--ss-font-mono);
    font-size: var(--ss-ui-sm);
    color: var(--ss-fg-muted);
    text-decoration: none;

    &:hover {
      color: var(--ss-primary);
    }
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .body {
    flex: 1;
    display: grid;
    grid-template-columns: var(--ss-shell-side-w) 1fr;
    align-items: start;
  }
  .nav {
    position: sticky;
    top: var(--ss-shell-top-h);
    height: calc(100vh - var(--ss-shell-top-h));
    overflow-y: auto;
  }
  // The disclosure (and the panel's GitHub link) only exist on narrow screens
  // (see the media queries below).
  .nav-toggle,
  .panel-ext {
    display: none;
  }
  .main {
    padding: var(--ss-main-py) var(--ss-main-px);
    min-width: 0;
    outline: none;
  }
  @media (max-width: 720px) {
    .body {
      grid-template-columns: 1fr;
    }
    .nav {
      position: sticky;
      top: var(--ss-shell-top-h);
      z-index: 5;
      height: auto;
      max-height: calc(100dvh - var(--ss-shell-top-h));
      background: var(--ss-bg);
      border-block-end: 1px solid var(--ss-line);
    }
    .nav-toggle {
      display: flex;
      align-items: center;
      gap: var(--ss-s-3);
      inline-size: 100%;
      min-block-size: 44px;
      padding: 0 var(--ss-main-px);
      background: transparent;
      border: 0;
      color: var(--ss-fg);
      font-family: var(--ss-font-mono);
      font-size: var(--ss-ui-md);
      text-align: start;
      cursor: pointer;

      &:hover {
        background: var(--ss-hover);
      }
      &:focus-visible {
        outline-offset: -2px;
      }
    }
    .nav-toggle-label {
      color: var(--ss-fg-muted);
    }
    .nav-toggle-current {
      flex: 1;
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: var(--ss-fg-shine);
    }
    .nav-toggle-icon {
      display: inline-flex;
      color: var(--ss-fg-muted);
      transition: transform var(--ss-dur-fast) var(--ss-ease);

      &.open {
        transform: rotate(180deg);
      }
    }
    // Closed = display:none, so the links leave the tab order and the a11y tree.
    .nav-panel {
      display: none;
      max-height: calc(100dvh - var(--ss-shell-top-h) - 44px);
      overflow-y: auto;
      overscroll-behavior: contain;
      border-block-start: 1px solid var(--ss-line);

      &.open {
        display: block;
      }
      :global(.ss-side) {
        inline-size: auto;
        border-inline-end: 0;
      }
    }
    // Narrow screens keep the glyph; the link stays named by the hidden label.
    .ext-label {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
  }
  @media (max-width: 480px) {
    // The "docs" tag is decoration; drop it so the bar's controls fit.
    .brand .tag {
      display: none;
    }
    .tools {
      gap: 0;
    }
    .ext {
      display: none;
    }
    .panel-ext {
      display: flex;
      align-items: center;
      gap: var(--ss-s-2);
      min-block-size: 44px;
      padding: 0 var(--ss-main-px);
      border-block-start: 1px solid var(--ss-line);
      font-family: var(--ss-font-mono);
      font-size: var(--ss-ui-md);
      color: var(--ss-fg-muted);
      text-decoration: none;

      &::before {
        content: none;
      }
      &:hover {
        color: var(--ss-primary);
      }
    }
  }
</style>
