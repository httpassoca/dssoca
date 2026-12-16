<script lang="ts">
  import type { PropDoc } from '$lib/docs.config'
  import { renderInline } from '$lib/changelog'
  import { scrollFocus } from '$lib/scroll-focus'
  let { props }: { props: PropDoc[] } = $props()
</script>

<!-- Scrolls sideways on narrow screens; scrollFocus gives it a tab stop then. -->
<div class="wrap" {@attach scrollFocus()}>
  <table>
    <thead>
      <tr>
        <th>Prop</th>
        <th>Type</th>
        <th>Default</th>
        <th>Description</th>
      </tr>
    </thead>
    <tbody>
      {#each props as p (p.name)}
        <tr>
          <td><code class="name">{p.name}</code></td>
          <td><code class="type">{p.type}</code></td>
          <td
            >{#if p.default}<code>{p.default}</code>{:else}<span class="dash">—</span>{/if}</td
          >
          <!-- Developer-authored inline Markdown, escaped by renderInline (trusted). -->
          <!-- eslint-disable-next-line svelte/no-at-html-tags -->
          <td class="desc">{@html renderInline(p.desc)}</td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<style lang="scss">
  .wrap {
    overflow-x: auto;
    border: 1px solid var(--ss-line);
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-family: var(--ss-font-mono);
    font-size: var(--ss-size-xs);
  }
  th,
  td {
    text-align: start;
    padding: var(--ss-s-2) var(--ss-s-3);
    border-block-end: 1px solid var(--ss-line);
    vertical-align: top;
  }
  th {
    color: var(--ss-fg-faint);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    background: var(--ss-bg-elev);
  }
  td {
    color: var(--ss-fg);
  }
  tbody tr:last-child td {
    border-block-end: none;
  }
  .desc {
    min-inline-size: 24ch;
  }
  .desc :global(strong) {
    color: var(--ss-fg-shine);
    font-weight: 600;
  }
  code,
  .desc :global(code) {
    background: var(--ss-bg);
    border: 1px solid var(--ss-line);
    padding: 0.1em 0.4em;
  }
  .desc :global(code) {
    color: var(--ss-lime);
  }
  .name {
    color: var(--ss-primary);
  }
  .type {
    color: var(--ss-lime);
  }
  .dash {
    color: var(--ss-fg-faint);
  }
</style>
