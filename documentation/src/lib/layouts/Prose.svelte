<script lang="ts">
  // mdsvex layout: wraps every `.svx` page's Markdown in a token-styled prose
  // shell. The Markdown elements are rendered by the child page (a different
  // Svelte scope), so they're styled via `:global(...)` below. mdsvex passes
  // the page's frontmatter as props: `title` / `description` fill the <head>.
  import { scrollFocus } from '$lib/scroll-focus'

  let {
    children,
    title,
    description,
  }: { children?: import('svelte').Snippet; title?: string; description?: string } = $props()
</script>

<svelte:head>
  {#if title}<title>{title} — dssoca</title>{/if}
  {#if description}<meta name="description" content={description} />{/if}
</svelte:head>

<!-- Code blocks and tables that scroll sideways get a tab stop (lib/scroll-focus.ts). -->
<article class="prose" {@attach scrollFocus('pre, table')}>
  {@render children?.()}
</article>

<style lang="scss">
  .prose {
    max-width: 56rem;
    margin-inline: auto;

    :global(h1) {
      font-family: var(--ss-font-display);
      font-size: var(--ss-size-h1);
      color: var(--ss-fg-shine);
      letter-spacing: -0.01em;
      margin: 0 0 var(--ss-s-3);
    }
    :global(h2) {
      font-family: var(--ss-font-subhead);
      font-size: var(--ss-size-h2);
      color: var(--ss-fg-shine);
      margin: var(--ss-s-10) 0 var(--ss-s-3);
      padding-block-end: var(--ss-s-2);
      border-block-end: 1px solid var(--ss-line);
    }
    :global(h3) {
      font-size: var(--ss-size-h3);
      color: var(--ss-fg-shine);
      margin: var(--ss-s-6) 0 var(--ss-s-2);
    }
    :global(p),
    :global(li) {
      font-family: var(--ss-font-body);
      font-size: var(--ss-size-sm);
      line-height: var(--ss-leading);
      color: var(--ss-fg);
      /* Running text stays at a readable measure; code and tables use the full column. */
      max-inline-size: 80ch;
    }
    :global(p) {
      margin: 0 0 var(--ss-s-4);
    }
    :global(ul),
    :global(ol) {
      margin: 0 0 var(--ss-s-4);
      padding-inline-start: var(--ss-s-6);
      display: flex;
      flex-direction: column;
      gap: var(--ss-s-1);
    }
    :global(a) {
      color: var(--ss-primary);
      text-decoration: none;
      border-block-end: 1px solid var(--ss-primary-soft);
    }
    :global(a:hover) {
      border-block-end-color: var(--ss-primary);
    }
    :global(strong) {
      color: var(--ss-fg-shine);
      font-weight: 600;
    }
    :global(code) {
      font-family: var(--ss-font-mono);
      font-size: 0.9em;
      background: var(--ss-bg-elev);
      border: 1px solid var(--ss-line);
      padding: 0.1em 0.4em;
      color: var(--ss-lime);
    }
    :global(pre) {
      background: var(--ss-code-bg);
      color: var(--ss-code-fg);
      border: 1px solid var(--ss-line);
      padding: var(--ss-s-4);
      overflow-x: auto;
      margin: 0 0 var(--ss-s-4);
    }
    :global(pre code) {
      background: none;
      border: none;
      padding: 0;
      color: inherit;
      font-size: var(--ss-size-xs);
    }
    :global(blockquote) {
      margin: 0 0 var(--ss-s-4);
      padding: var(--ss-s-1) var(--ss-s-4);
      border-inline-start: 2px solid var(--ss-primary);
      color: var(--ss-fg-muted);
    }
    :global(table) {
      width: 100%;
      border-collapse: collapse;
      margin: 0 0 var(--ss-s-4);
      font-family: var(--ss-font-mono);
      font-size: var(--ss-size-xs);
    }
    :global(th),
    :global(td) {
      text-align: start;
      padding: var(--ss-s-2) var(--ss-s-3);
      border: 1px solid var(--ss-line);
    }
    /* Narrow screens: a table scrolls inside its own box instead of squeezing
       its cells (and code tokens inside them) into one-word lines. */
    @media (max-width: 720px) {
      :global(table) {
        display: block;
        overflow-x: auto;
      }
      :global(td code) {
        white-space: nowrap;
      }
    }
    :global(th) {
      color: var(--ss-fg-faint);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      background: var(--ss-bg-elev);
    }
    :global(hr) {
      border: none;
      border-block-start: 1px solid var(--ss-line);
      margin: var(--ss-s-8) 0;
    }
  }
</style>
