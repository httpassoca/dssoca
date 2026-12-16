import { type ComponentDoc, SIZE_PROP } from './types'

export const topbar: ComponentDoc = {
  name: 'Topbar',
  slug: 'topbar',
  htmlExample: {
    props: {
      active: 'overview',
      tabs: ['overview', 'logs'],
      user: 'ops@example.com',
      services: false,
      stats: [],
      clock: false,
    },
    behaviour: 'css',
    note: 'Static shell chrome; the clock, mod+k hook and roving tabs need the Svelte component.',
  },
  tagline: 'App-shell top bar with tabs.',
  description:
    'The application top bar: brand, a tab strip (buttons or real links), optional right-aligned chrome (services summary, stats, ⌘K chip, live clock), and a user control. Adds a skip link, a command-menu hook (Cmd+K on Apple platforms, Ctrl+K elsewhere — registered through the shortcut registry), custom brand/user snippets, and an optional sticky position. Uses header/nav landmarks and keyboard tab navigation, and degrades gracefully to a plain brand + tabs bar when the built-in chrome is opted out.',
  storyId: 'components-topbar--default',
  usage: `<script>
  import { Topbar } from 'dssoca';
</script>

<!-- Link tabs: object tabs with href render real <a href> elements; the
     active tab is matched by id and carries aria-current="page". -->
<Topbar
  active="work"
  tabs={[
    { id: 'home', label: 'Home', href: '/' },
    { id: 'work', label: 'Work', href: '/work' },
    { id: 'about', label: 'About', href: '/about' }
  ]}
/>

<!-- Minimal Topbar: no services dot, no clock, no stats; the ⌘K chip is
     auto-hidden because no onCommand handler is passed. -->
<Topbar
  active="work"
  tabs={[{ id: 'work', href: '/work' }]}
  services={false}
  clock={false}
  stats={[]}
/>`,
  props: [
    { name: 'active', type: 'string', default: "'overview'", desc: 'Active tab id.' },
    {
      name: 'tabs',
      type: 'Array<string | { id; label?; href? }>',
      desc: 'Tab strip (has a built-in default set). Strings are shorthand for `{ id, label: id }`; `label` defaults to `id`; tabs with `href` render as real `<a href>` links (SSR-friendly).',
    },
    { name: 'user', type: 'string', desc: 'Current user label.' },
    {
      name: 'onTab',
      type: '(tab: string) => void',
      desc: 'Fired with the tab id on activation (also for `href` tabs, as an SPA fallback).',
    },
    {
      name: 'onCommand',
      type: '() => void',
      desc: 'Fired when the command menu is opened (chip click or mod+K — Cmd+K on Apple platforms, Ctrl+K elsewhere). The chip (a `Kbd` with a platform-true `aria-keyshortcuts`) and the shortcut only exist when this is provided.',
    },
    {
      name: 'onUser',
      type: '() => void',
      desc: 'Fired when the user chip is activated (when no `userMenu` snippet given).',
    },
    {
      name: 'userMenu',
      type: 'Snippet',
      desc: 'Custom user/avatar control on the right; overrides the default user button.',
    },
    {
      name: 'brand',
      type: 'Snippet',
      desc: 'Custom brand mark + name; defaults to the built-in logo.',
    },
    {
      name: 'stats',
      type: '{ key; value; title? }[]',
      desc: 'Right-aligned stat segments; defaults to built-in homelab stats. Pass `[]` to remove.',
    },
    {
      name: 'services',
      type: 'boolean | { up: number; total: number }',
      default: 'true',
      desc: 'Services status segment: `true` keeps the built-in 6/7 demo summary, an object renders real numbers, `false` removes it.',
    },
    {
      name: 'clock',
      type: 'boolean',
      default: 'true',
      desc: 'Show the live clock segment; `false` removes it.',
    },
    {
      name: 'skipTarget',
      type: 'string',
      default: "'#main'",
      desc: 'Anchor the skip link jumps to.',
    },
    {
      name: 'sticky',
      type: 'boolean',
      default: 'true',
      desc: 'Stick the header to the top of the viewport.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'Primary'",
      desc: 'Accessible name for the tab-strip `<nav>` landmark (distinguishes it from other navs on the page).',
    },
    SIZE_PROP,
  ],
  notes:
    'Active tabs carry `aria-current="page"`. Button tabs use a roving tabindex (arrow keys move focus, Home/End jump; ArrowLeft/ArrowRight follow the reading direction, so they swap under `dir="rtl"`); the active tab is the tab stop, or the first button tab when `active` matches no tab; link tabs stay in the natural tab order so they work without JS, while still supporting the arrow keys. The command shortcut is registry-backed (id `ss:topbar-command`, `mod+k`): it lists in ShortcutsHelp and obeys `shortcuts.setEnabled()` / `shortcuts.remap()` — it fires on the platform modifier only (Cmd+K on Apple, Ctrl+K elsewhere); remap to `\'mod+k, ctrl+k\'` if you want both. Don\'t pair it with a default-shortcut SearchPalette: both bind `mod+k` and the last one mounted wins — give one of them the chord (e.g. `shortcut={false}` on the palette, or skip `onCommand`). Responsive behavior is built in: the tab strip shrinks and scrolls horizontally instead of overflowing the bar, the optional stat segments hide below 720px, and below 520px the strip and the read-only clock hide and the segments tighten their padding; the user control is the one right-hand segment that shrinks (the built-in button clips a long label), so the bar never runs past a phone-width viewport (pair with BottomNav for mobile navigation, or pass `tabs={[]}` to drop the strip entirely) — never target `.ss-topbar` internals from global CSS. On keyboard-less devices (`hover: none` + `pointer: coarse`) the ⌘K chip hides itself (Kbd\'s `hideOnMobile` default) and the command button shows a decorative `search` glyph instead, so the tap target never renders empty.',
  guide: { href: '/keyboard', label: 'Making your site keyboard-friendly' },
}
