import { type ComponentDoc, SIZE_PROP } from './types'

export const sidebar: ComponentDoc = {
  name: 'Sidebar',
  slug: 'sidebar',
  htmlExample: {
    props: {
      active: 'overview',
      groups: [
        {
          section: 'Main',
          items: [
            { id: 'overview', label: 'Overview', icon: 'home' },
            { id: 'logs', label: 'Logs', icon: 'logs', status: 'up', badge: 3 },
          ],
        },
      ],
    },
    behaviour: 'css',
    note: 'Static navigation; disclosures need your own JS.',
  },
  tagline: 'App-shell navigation sidebar.',
  description:
    'The application sidebar: grouped, icon-led navigation rendered as proper `<nav>` + `<ul>/<li>`. Items can link (`href`), carry a status dot and a square `badge`, and nest one level of children with the disclosure pattern. Collapses to an icon-only rail.',
  storyId: 'components-sidebar--default',
  usage: `<script>
  import { Sidebar } from 'dssoca';
  let active = $state('overview');
  let collapsed = $state(false);
</script>

<Sidebar
  {active}
  {collapsed}
  onSelect={(id) => (active = id)}
  onToggleCollapsed={(c) => (collapsed = c)}
/>`,
  props: [
    { name: 'active', type: 'string', default: "'overview'", desc: 'Active item id.' },
    {
      name: 'groups',
      type: 'SideGroup[]',
      desc: 'Sections of items ({ id, label, icon?, status?, href?, external?, badge?, children? }); has a built-in default. `external` (with `href`) opens in a new tab with `rel="noopener noreferrer"`, a trailing external glyph and an "(opens in a new tab)" announcement.',
    },
    { name: 'onSelect', type: '(id: string) => void', desc: 'Selection handler.' },
    {
      name: 'collapsed',
      type: 'boolean',
      default: 'false',
      desc: 'Collapse to an icon-only rail; labels/section text are hidden.',
    },
    {
      name: 'onToggleCollapsed',
      type: '(collapsed: boolean) => void',
      desc: 'Fired when the built-in collapse toggle is pressed. The toggle renders only when this is set; it is named "Sidebar" and reports its state with `aria-expanded` (true while the rail is expanded).',
    },
    SIZE_PROP,
  ],
  notes:
    'Exports the `SideItem`, `SideGroup`, and `SideStatus` types from `dssoca`. `SideItem` gains `href`, `external` (off-site `href`: new tab, safe `rel`, external glyph, announced — the docs nav uses it for the Inspirations site), `badge`, optional `icon` (omit for a text-only item), and one level of nested `children`. The rail stretches to fill its host container’s height (`min-height: 100%`), so the border/background span the full screen or column; it still grows past the viewport when the nav is long. A degraded/down `status` is never colour-only: next to the dot a visually hidden word (", degraded" / ", down") joins the item name, and in the collapsed rail it is folded into the `aria-label`. A parent with `children` is a disclosure button (`aria-expanded` / `aria-controls`); it opens by itself when a child is the active item, and while it is closed its children are really hidden (`hidden`, `display: none`): out of the tab order and the accessibility tree. Section and sub-panel ids are prefixed with a per-instance `$props.id()`, so several Sidebars can share a page. The disclosure caret is the shared `Icon` `chevron`, pointing inline-end while closed and down when open. Borders, indents and the caret use logical properties, so the rail mirrors under `dir="rtl"`.',
}
