import { type ComponentDoc, SIZE_PROP } from './types'

export const bottomNav: ComponentDoc = {
  name: 'BottomNav',
  slug: 'bottom-nav',
  htmlExample: {
    props: {
      items: [
        { id: 'home', label: 'Home', icon: 'home', href: '#home' },
        { id: 'logs', label: 'Logs', icon: 'logs', href: '#logs', badge: 3 },
      ],
      active: 'home',
    },
    behaviour: 'css',
    note: 'Static markup: set aria-current="page" on the active tab yourself.',
  },
  tagline: 'Fixed, thumb-reachable bottom tab bar.',
  description:
    'A fixed, bottom-anchored row of equal-width icon+label tabs for mobile/compact app shells: a blurred, elevated `<nav>` + `<ul>/<li>` list with an active highlight, optional per-tab count badges, and safe-area inset padding. Tabs can be real links (`href`) or selection buttons. Ported from a mobile bottom-nav pattern.',
  storyId: 'components-bottomnav--default',
  usage: `<script>
  import { BottomNav } from 'dssoca';

  let active = $state('home');
  const items = [
    { id: 'home',     label: 'Home',     icon: 'grid' },
    { id: 'services', label: 'Services', icon: 'flex' },
    { id: 'activity', label: 'Activity', icon: 'activity', badge: 3 },
    { id: 'account',  label: 'Account',  icon: 'user' },
  ];
</script>

<BottomNav {items} {active} onSelect={(id) => (active = id)} />`,
  props: [
    {
      name: 'items',
      type: 'BottomNavItem[]',
      desc: 'Tabs ({ id, label, icon, href?, badge?, disabled? }) rendered left → right in equal-width columns; has a built-in default. A `disabled` tab renders inert: no navigation/`onSelect`, `aria-disabled="true"`, skipped by the tab order.',
    },
    {
      name: 'active',
      type: 'string',
      desc: 'Id of the active tab; highlighted and marked `aria-current="page"`.',
    },
    {
      name: 'onSelect',
      type: '(id: string) => void',
      desc: 'Fired with the tab id on activation (also fires for `href` tabs as an SPA fallback).',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'Primary'",
      desc: 'Accessible name for the wrapping `<nav>` landmark.',
    },
    SIZE_PROP,
  ],
  notes:
    'Exports the `BottomNavItem` type from `dssoca`. Fixed to the viewport bottom with a blurred/elevated background; the bar height derives from `--ss-bottom-nav-h` (tracks `--ss-shell-top-h`) so it rescales with the size axis. Each tab is a ≥44px hit target (WCAG 2.5.8) and reserves `env(safe-area-inset-bottom)`. A tab renders as `<a href>` when `href` is set, otherwise a `<button>` (a `disabled` tab always renders as a natively disabled `<button>`, even with `href`); a count `badge` is read after the label: the visible badge is `aria-hidden` and a visually hidden `<span class="sr-only">, 3</span>` follows the `.label`, so the name ("Logs, 3") always starts with the visible label (WCAG 2.5.3) — there is no `aria-label`. In plain HTML, keep that hidden text in step with the badge. The active tab keeps full-strength label text on the accent wash; the glyph and the 2px top rail carry the accent. The count badge\'s position/box/type rescale with the size axis via the `--ss-bottom-nav-badge-*` tokens (top, dx, min-w, h, fs, px) and sit on the glyph\'s inline-end shoulder, mirroring under `dir="rtl"`.',
}
