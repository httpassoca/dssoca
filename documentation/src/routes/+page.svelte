<script lang="ts">
  import { browser } from '$app/environment'
  import { Icon, Link } from 'dssoca'
  import { GITHUB_URL } from '$lib/search'
  import { COMPONENTS } from '$lib/docs.config'
  import ComponentField from '$lib/components/ComponentField.svelte'
</script>

<svelte:head>
  <title>dssoca — a Svelte 5 design system</title>
</svelte:head>

<!-- Full-screen branded landing. The docs shell (top bar + sidebar) is hidden on
     this route by +layout.svelte; data-theme is pinned dark for the scrim. -->
<section class="landing" data-theme="dark">
  <!-- The live component "workstation" behind the hero (client-only). -->
  {#if browser}
    <div class="field-bg"><ComponentField /></div>
  {/if}

  <!-- Full-screen radial gradient centred on the hero, over the dimmed field (so
       the centre reads dark behind the hero) but below a hovered tile (z:5), so a
       hovered card still pops to full. Spans the whole screen. -->
  <div class="scrim" aria-hidden="true"></div>

  <div class="hero">
    <div class="brand">
      <svg class="mark" viewBox="0 0 103 89" aria-hidden="true">
        <path
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M51.5 0L0 89H103L51.5 0ZM23.8643 80.151H87.6468L71.6884 52.5724L23.8643 80.151ZM65.5911 42.0354L60.7383 33.649L46.1956 42.0354H65.5911ZM56.14 25.7024L51.5 17.6837L42.2125 33.7339L56.14 25.7024ZM32.0977 51.2138L20.2949 71.6111L55.6656 51.2138H32.0977Z"
          fill="currentColor"
        />
      </svg>
      <h1 class="wordmark">DSSOCA</h1>
    </div>

    <p class="lede">
      A token-driven <strong>Svelte&nbsp;5</strong> design system — signal green on near-black,
      monospace-forward, <strong>zero border-radius</strong> everywhere. One <code>theme.css</code>
      and {COMPONENTS.length} components, configured along two orthogonal axes.
    </p>

    <!-- Real links (not a <button> inside an <a>): one primary action, one quiet secondary. -->
    <div class="cta">
      <Link variant="button" href="/introduction">Get started</Link>
      <Link href="/components">Browse components</Link>
    </div>

    <p class="repo">
      <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
        <Icon name="github" px={16} decorative />
        <span>GitHub</span>
        <span class="sr">(opens in a new tab)</span>
      </a>
      <a href="/changelog">Changelog</a>
    </p>
  </div>
</section>

<style lang="scss">
  // At least one screen tall, and taller when the hero needs it (a short
  // landscape phone, 200% zoom) — the page then scrolls instead of clipping.
  .landing {
    position: relative;
    min-height: 100vh;
    min-height: 100dvh;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--ss-bg);
  }

  .field-bg {
    position: absolute;
    inset: 0;
    // no stacking context here, so a hovered tile can lift above its neighbours
  }

  .scrim {
    position: absolute;
    inset: 0;
    z-index: 2; // over the dimmed field; under a hovered tile (z:5) and the hero
    pointer-events: none;
    // darkest at the centre (behind the hero), fading out to the edges
    background: radial-gradient(
      circle,
      color-mix(in srgb, var(--ss-bg) 67%, transparent) 0%,
      transparent 100%
    );
  }

  .hero {
    position: relative;
    z-index: 10; // above every tile (incl. a hovered one at z:5)
    // Let hover fall through to the field behind; only the buttons opt back in.
    pointer-events: none;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: var(--ss-main-px);
    max-width: 54rem;

    // logo + wordmark, side by side
    .brand {
      display: flex;
      align-items: center;
      gap: var(--ss-s-4);
      margin-block-end: var(--ss-s-6);
    }
    .mark {
      flex: 0 0 auto;
      width: clamp(48px, 7vw, 76px);
      height: auto;
      color: var(--ss-primary);
    }
    .wordmark {
      margin: 0;
      font-family: var(--ss-font-display);
      font-size: clamp(2.5rem, 7vw, var(--ss-size-display));
      letter-spacing: 0.12em;
      padding-inline-start: 0.12em; // balance the tracking on the trailing letter
      color: var(--ss-fg-shine);
      text-shadow: 0 2px 18px color-mix(in srgb, var(--ss-bg) 60%, transparent);
    }

    .lede {
      font-family: var(--ss-font-body);
      font-size: var(--ss-size-body);
      line-height: var(--ss-leading);
      color: var(--ss-fg-shine);
      // clear separation between the description and the buttons
      margin: 0 0 var(--ss-s-8);
      // a dark halo so the text stays legible over a bright hovered tile
      text-shadow:
        0 1px 12px color-mix(in srgb, var(--ss-bg) 90%, transparent),
        0 0 4px color-mix(in srgb, var(--ss-bg) 85%, transparent);

      code {
        font-family: var(--ss-font-mono);
        color: var(--ss-lime);
      }
      strong {
        color: var(--ss-fg);
        font-weight: 600;
      }
    }

    .cta {
      display: flex;
      align-items: center;
      gap: var(--ss-s-6);
      flex-wrap: wrap;
      justify-content: center;
      font-size: var(--ss-ui-md); // the controls' size, not the lede's
      pointer-events: auto; // re-enable interaction for the actions only
    }

    // Quiet secondary links under the actions: the repository and the release notes.
    .repo {
      display: flex;
      gap: var(--ss-s-6);
      margin: var(--ss-s-6) 0 0;
      pointer-events: auto;
      font-family: var(--ss-font-mono);
      font-size: var(--ss-ui-md);

      a {
        display: inline-flex;
        align-items: center;
        gap: var(--ss-s-2);
        min-block-size: var(--ss-s-6);
        color: var(--ss-fg);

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
    }
  }

  // Mobile: drop the component field entirely — just the hero on the gradient.
  @media (max-width: 640px) {
    .field-bg {
      display: none;
    }
  }
  @media (max-width: 560px) {
    .hero .cta {
      flex-direction: column;
      gap: var(--ss-s-4);
    }
  }
</style>
