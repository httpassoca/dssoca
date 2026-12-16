<script lang="ts">
  import { Badge } from 'dssoca'
  import type { ComponentDoc } from '$lib/docs.config'
  import { renderInline } from '$lib/changelog'
  import StoryEmbed from './StoryEmbed.svelte'
  import CodeBlock from './CodeBlock.svelte'
  import PropsTable from './PropsTable.svelte'
  import ComponentChangelog from './ComponentChangelog.svelte'
  import type { ComponentReleaseView } from '$lib/server/changelog'

  let {
    doc,
    html,
    changelog,
  }: { doc: ComponentDoc; html: string; changelog: ComponentReleaseView[] } = $props()
</script>

<!-- The doc strings are developer-authored inline Markdown (`code`, **bold**,
     links) from component-docs/*.ts; renderInline escapes everything else, so
     the {@html} below only ever carries trusted, escaped markup. -->
<!-- eslint-disable svelte/no-at-html-tags -->
<article>
  <header>
    <h1>{doc.name}</h1>
    <p class="tagline">{@html renderInline(doc.tagline)}</p>
    <p class="desc">{@html renderInline(doc.description)}</p>
  </header>

  <section>
    <h2>Demo</h2>
    <StoryEmbed storyId={doc.storyId} title={doc.name} />
  </section>

  <section>
    <h2>Usage</h2>
    <CodeBlock code={doc.usage} lang="svelte" />
    {#if doc.notes}
      <p class="notes">{@html renderInline(doc.notes)}</p>
    {/if}
    {#if doc.guide}
      <p class="notes">Guide: <a href={doc.guide.href}>{doc.guide.label}</a>.</p>
    {/if}
  </section>

  <section>
    <h2>HTML</h2>
    <p class="notes">
      {#if doc.htmlExample.behaviour === 'js'}
        <Badge tone="brand" size="sm">interactive with vanilla.js</Badge>
      {:else}
        <Badge tone="neutral" size="sm">CSS only, static markup</Badge>
      {/if}
      The exact markup the component renders, generated at build time. Use it with
      <code>dssoca/vanilla.css</code>{#if doc.htmlExample.behaviour === 'js'}
        +
        <code>dssoca/vanilla.js</code>{/if} — see <a href="/vanilla">Plain HTML &amp; CSS</a>.
    </p>
    <CodeBlock code={html} lang="html" />
    {#if doc.htmlExample.note}
      <p class="notes">{@html renderInline(doc.htmlExample.note)}</p>
    {/if}
  </section>

  <section>
    <h2>Props</h2>
    <PropsTable props={doc.props} />
  </section>

  <section>
    <h2 id="changelog">Changelog</h2>
    <ComponentChangelog releases={changelog} name={doc.name} />
  </section>
</article>

<style lang="scss">
  article {
    max-width: 56rem;
    margin-inline: auto;
    display: flex;
    flex-direction: column;
    gap: var(--ss-block-gap);
  }
  header h1 {
    font-family: var(--ss-font-display);
    font-size: var(--ss-size-h1);
    color: var(--ss-fg-shine);
    margin: 0 0 var(--ss-s-2);
  }
  .tagline {
    font-family: var(--ss-font-body);
    font-size: var(--ss-size-body);
    color: var(--ss-primary);
    margin: 0 0 var(--ss-s-3);
  }
  .desc {
    font-family: var(--ss-font-body);
    font-size: var(--ss-size-sm);
    line-height: var(--ss-leading);
    color: var(--ss-fg-muted);
    margin: 0;
  }
  section {
    display: flex;
    flex-direction: column;
    gap: var(--ss-s-3);
  }
  h2 {
    font-family: var(--ss-font-subhead);
    font-size: var(--ss-size-h2);
    color: var(--ss-fg-shine);
    margin: 0;
  }
  .notes :global(.ss-badge) {
    margin-inline-end: var(--ss-s-2);
  }
  // Inline code from the rendered Markdown: the same chip as the prose pages.
  header :global(code),
  .notes :global(code) {
    font-family: var(--ss-font-mono);
    font-size: 0.9em;
    background: var(--ss-bg-elev);
    border: 1px solid var(--ss-line);
    padding: 0.1em 0.4em;
    color: var(--ss-lime);
    overflow-wrap: anywhere;
  }
  header :global(strong),
  .notes :global(strong) {
    color: var(--ss-fg-shine);
    font-weight: 600;
  }
  .desc,
  .notes {
    max-inline-size: 80ch;
  }
  .notes {
    font-family: var(--ss-font-body);
    font-size: var(--ss-size-sm);
    line-height: var(--ss-leading);
    color: var(--ss-fg-muted);
    margin: 0;
  }
</style>
