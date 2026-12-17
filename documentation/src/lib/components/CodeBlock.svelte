<script lang="ts">
  import { highlight, langClass } from '$lib/highlight'
  import { scrollFocus } from '$lib/scroll-focus'

  // A static, copy-able code block with Prism syntax highlighting. Token
  // colours come from the global `code.css` (the --ss-code-* tokens), so it
  // follows the theme axis.
  interface Props {
    code: string
    lang?: string
  }
  let { code, lang = 'svelte' }: Props = $props()

  const highlighted = $derived(highlight(code, lang))
  const cls = $derived(langClass(lang))

  // 'idle' → 'copied' | 'failed' for 1.5s. The result is announced through
  // the status region below (the button's own name stays "Copy code").
  let status = $state<'idle' | 'copied' | 'failed'>('idle')
  let timer: ReturnType<typeof setTimeout> | undefined

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      status = 'copied'
    } catch {
      // clipboard unavailable (e.g. insecure context)
      status = 'failed'
    }
    clearTimeout(timer)
    timer = setTimeout(() => (status = 'idle'), 1500)
  }
</script>

<div class="code">
  <div class="bar">
    <span class="lang">{lang}</span>
    <span class="status" role="status"
      >{status === 'copied' ? 'Copied' : status === 'failed' ? 'Copy failed' : ''}</span
    >
    <button type="button" onclick={copy}>Copy<span class="sr"> code</span></button>
  </div>
  <pre class="language-{cls}" {@attach scrollFocus()}><code class="language-{cls}"
      >{@html highlighted}</code
    ></pre>
</div>

<style lang="scss">
  .code {
    border: 1px solid var(--ss-line);
    background: var(--ss-code-bg);
  }
  .bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--ss-s-3);
    padding: var(--ss-s-1) var(--ss-s-3);
    border-block-end: 1px solid var(--ss-line);
    background: var(--ss-bg-elev);
  }
  .status {
    margin-inline-start: auto;
    font-family: var(--ss-font-mono);
    font-size: var(--ss-ui-xs);
    color: var(--ss-fg-muted);
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .lang {
    font-family: var(--ss-font-mono);
    font-size: var(--ss-ui-xs);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--ss-fg-faint);
  }
  button {
    font-family: var(--ss-font-mono);
    font-size: var(--ss-ui-xs);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--ss-fg-muted);
    background: transparent;
    border: 1px solid var(--ss-line);
    min-block-size: var(--ss-s-6);
    padding: 0 var(--ss-s-2);
    cursor: pointer;
    transition:
      color var(--ss-dur-fast) var(--ss-ease),
      border-color var(--ss-dur-fast) var(--ss-ease);
  }
  button:hover {
    color: var(--ss-primary);
    border-color: var(--ss-primary);
  }
  pre {
    margin: 0;
    padding: var(--ss-s-4);
    overflow-x: auto;
    color: var(--ss-code-fg);
    font-family: var(--ss-font-mono);
    font-size: var(--ss-size-xs);
    line-height: 1.6;
  }
  // theme.css gives every <code> an inline-chip background; inside a block it
  // would paint one box per line.
  pre code {
    background: none;
    border: 0;
    padding: 0;
  }
</style>
